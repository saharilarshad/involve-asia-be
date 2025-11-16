import { Injectable, NestMiddleware } from "@nestjs/common";
import { Request, Response } from "express";

@Injectable()
export class CorsMiddleware implements NestMiddleware {
  use(req: Request, res:Response, next: Function){
    res.removeHeader('Access-Control-Allow-Origin')
    next()
  }
}