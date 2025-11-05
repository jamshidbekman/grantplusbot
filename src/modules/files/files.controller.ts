import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  UseFilters,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { multerOptions } from './file.constants';
import { MulterExceptionFilter } from 'src/common/filters/multer-exception.filter';

@Controller('files')
export class FilesController {
  @Post('upload')
  @UseFilters(MulterExceptionFilter)
  @UseInterceptors(FileInterceptor('file', multerOptions))
  async UploadFileController(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Iltimos, fayl yuboring.');
    }
    return {
      message: 'Yuklandi',
      file_url: `http://localhost:4274/uploads/${file.filename}`,
    };
  }
}
