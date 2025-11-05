import { HttpException, HttpStatus } from '@nestjs/common';
import { existsSync, mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';

export const FILE_UPLOAD_CONSTANTS = {
  MAX_FILE_SIZE: 5000 * 1024 * 1024, // 5GB
  ALLOWED_FILE_TYPES: {
    IMAGES: ['image/jpeg', 'image/jpg', 'image/png', 'image/svg+xml'],
    DOCUMENTS: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ],
    SPREADSHEETS: [
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ],
    VIDEOS: [
      'video/mp4',
      'video/mpeg',
      'video/ogg',
      'video/webm',
      'video/avi',
      'video/x-matroska',
      'video/quicktime',
      'video/x-ms-wmv',
    ],
  },
  UPLOAD_DIRECTORY: 'uploads',
};

export const multerOptions = {
  limits: {
    fileSize: FILE_UPLOAD_CONSTANTS.MAX_FILE_SIZE,
  },
  fileFilter: (req: any, file: Express.Multer.File, callback: Function) => {
    const allowedTypes = [
      ...FILE_UPLOAD_CONSTANTS.ALLOWED_FILE_TYPES.IMAGES,
      ...FILE_UPLOAD_CONSTANTS.ALLOWED_FILE_TYPES.DOCUMENTS,
      ...FILE_UPLOAD_CONSTANTS.ALLOWED_FILE_TYPES.SPREADSHEETS,
      ...FILE_UPLOAD_CONSTANTS.ALLOWED_FILE_TYPES.VIDEOS,
    ];

    if (!allowedTypes.includes(file.mimetype)) {
      return callback(
        new HttpException(
          `Fayl formatiga ruxsat berilmagan. Ruxsat berilgan formatlar: pdf, doc, docx, xlsx, png, jpg, jpeg, svg, mp4, mov, avi, mkv, webm.`,
          HttpStatus.UNSUPPORTED_MEDIA_TYPE,
        ),
        false,
      );
    }

    callback(null, true);
  },
  storage: diskStorage({
    destination: (
      req: Express.Request,
      file: Express.Multer.File,
      callback: Function,
    ) => {
      const uploadPath = `./${FILE_UPLOAD_CONSTANTS.UPLOAD_DIRECTORY}`;
      if (!existsSync(uploadPath)) {
        mkdirSync(uploadPath, { recursive: true });
      }

      callback(null, uploadPath);
    },
    filename: (
      req: Express.Request,
      file: Express.Multer.File,
      callback: Function,
    ) => {
      const fileExt = extname(file.originalname);
      const fileName = `${uuidv4()}${fileExt}`;
      callback(null, fileName);
    },
  }),
};
