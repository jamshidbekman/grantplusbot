import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { MulterError } from 'multer';

@Catch(MulterError)
export class MulterExceptionFilter implements ExceptionFilter {
  catch(exception: MulterError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    response.status(HttpStatus.PAYLOAD_TOO_LARGE).json({
      success: false,
      statusCode: HttpStatus.PAYLOAD_TOO_LARGE,
      message: 'Fayl hajmi 500mbdan oshmasligi kerak!',
      timestamp: new Date().toISOString(),
      path: ctx.getRequest().url,
    });
  }
}
