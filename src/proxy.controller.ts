import { All, Body, Controller, Req, Res, UseGuards, UseInterceptors } from '@nestjs/common';
import { Request, Response } from 'express';
import { JsonObjectPipe, RequestPolicyGuard, RequestTimingInterceptor } from './pipeline';

@Controller()
@UseGuards(RequestPolicyGuard)
@UseInterceptors(RequestTimingInterceptor)
export class ProxyController {
  @All('{*path}')
  async forward(
    @Req() request: Request,
    @Res() response: Response,
    @Body(new JsonObjectPipe()) body: any
  ) {
    const upstream = process.env.LEGACY_UPSTREAM_URL;
    if (!upstream) return response.status(503).json({ error: 'Store API is not available.' });

    const headers = new Headers();
    for (const name of ['accept', 'content-type', 'cookie']) {
      const value = request.headers[name];
      if (typeof value === 'string') headers.set(name, value);
    }

    const hasBody = !['GET', 'HEAD'].includes(request.method);
    const result = await fetch(new URL(request.originalUrl, upstream), {
      method: request.method,
      headers,
      body: hasBody && body !== undefined ? JSON.stringify(body) : undefined,
      redirect: 'manual'
    });

    result.headers.forEach((value, name) => {
      if (!['connection', 'content-length', 'transfer-encoding', 'set-cookie'].includes(name.toLowerCase())) {
        response.setHeader(name, value);
      }
    });
    const cookies = result.headers.getSetCookie();
    if (cookies.length) response.setHeader('Set-Cookie', cookies);

    response.status(result.status);
    if (request.method === 'HEAD' || result.status === 204 || result.status === 304) return response.end();
    return response.send(Buffer.from(await result.arrayBuffer()));
  }
}