import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { IResponse } from "../interface/IResponse";


@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, IResponse<T>> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<IResponse<T>> {
    const req = context.switchToHttp().getRequest();

    if (req.originalUrl.includes('/query')) {
      return next.handle();
    }

    const res = context.switchToHttp().getResponse();

    const message =
      res.statusCode === 201
        ? 'Created successfully'
        : res.statusCode === 204
          ? 'No content'
          : res.statusCode >= 200 && res.statusCode < 300
            ? 'Success'
            : 'Error';

    return next.handle().pipe(
      map((data) => ({
        // status: context.switchToHttp().getResponse().statusCode,
        // data
        responseCode: res.statusCode || 200,
        responseMessage: message,
        responseObject: data,
      }))
    )
  }
}