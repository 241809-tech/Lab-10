import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { ProxyController } from './proxy.controller';
import { RequestLoggerMiddleware } from './pipeline';

@Module({
  controllers: [ProxyController],
  providers: [RequestLoggerMiddleware]
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestLoggerMiddleware).forRoutes({ path: '{*path}', method: RequestMethod.ALL });
  }
}