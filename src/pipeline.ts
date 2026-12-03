import {
  ArgumentsHost,
  BadRequestException,
  CallHandler,
  Catch,
  ExceptionFilter,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
  PipeTransform,
  CanActivate
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { Request, Response } from 'express';

@Injectable()
export class RequestLoggerMiddleware {
  private readonly logger = new Logger('RequestPipeline');

  use(req: Request, res: Response, next: () => void) {
    const started = Date.now();
    const requestId = require('node:crypto').randomUUID();
    res.setHeader('X-Request-Id', requestId);
    res.on('finish', () => {
      this.logger.log(`${requestId} ${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - started}ms`);
    });
    next();
  }
}

@Injectable()
export class RequestPolicyGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();
    const allowed = ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'];
    if (!allowed.includes(request.method)) throw new BadRequestException('HTTP method is not supported.');
    return true;
  }
}

@Injectable()
export class RequestTimingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const response = context.switchToHttp().getResponse<Response>();
    response.setHeader('X-Powered-By', 'NestJS Request Pipeline');
    return next.handle();
  }
}

@Injectable()
export class JsonObjectPipe implements PipeTransform {
  transform(value: unknown) {
    if (value === undefined || value === null) return value;
    if (typeof value !== 'object' || Array.isArray(value)) {
      throw new BadRequestException('Request body must be a JSON object.');
    }
    return value;
  }
}

@Catch()
export class RequestPipelineExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();
    const status = typeof exception?.getStatus === 'function' ? exception.getStatus() : 500;
    const detail = typeof exception?.getResponse === 'function' ? exception.getResponse() : null;
    const message = typeof detail === 'string' ? detail : detail?.message || 'Internal server error.';
    response.status(status).json({
      statusCode: status,
      error: Array.isArray(message) ? message.join(', ') : message,
      timestamp: new Date().toISOString()
    });
  }
}