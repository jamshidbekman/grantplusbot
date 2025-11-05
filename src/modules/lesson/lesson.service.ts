import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { UpdateLessonDto } from './dto/update-lesson.dto';
import { Lesson } from './entities/lesson.entity';

@Injectable()
export class LessonService {
  constructor(
    @InjectRepository(Lesson)
    private readonly lessonRepository: Repository<Lesson>,
  ) {}

  async create(createLessonDto: CreateLessonDto): Promise<Lesson> {
    const lesson = this.lessonRepository.create(createLessonDto);
    return this.lessonRepository.save(lesson);
  }

  async findAll(): Promise<Lesson[]> {
    return this.lessonRepository.find({ order: { priority: 'ASC' } });
  }

  async findOne(id: string): Promise<Lesson> {
    const lesson = await this.lessonRepository.findOne({ where: { id } });
    if (!lesson)
      throw new NotFoundException(`Lesson with ID "${id}" not found`);
    return lesson;
  }

  async update(id: string, updateLessonDto: UpdateLessonDto): Promise<Lesson> {
    const lesson = await this.findOne(id);
    Object.assign(lesson, updateLessonDto);
    return this.lessonRepository.save(lesson);
  }

  async remove(id: string): Promise<void> {
    const result = await this.lessonRepository.delete(id);
    if (result.affected === 0)
      throw new NotFoundException(`Lesson with ID "${id}" not found`);
  }

  async findByPriority(priority: number): Promise<Lesson | null> {
    return this.lessonRepository.findOne({ where: { priority } });
  }

  async updateVideoFileId(id: string, videoFileId: string): Promise<void> {
    await this.lessonRepository.update(id, { video: videoFileId });
  }
}
