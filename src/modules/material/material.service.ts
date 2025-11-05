import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Material } from './entities/material.entity';

@Injectable()
export class MaterialService {
  constructor(
    @InjectRepository(Material)
    private readonly materialRepository: Repository<Material>,
  ) {}

  async create(data: Partial<Material>): Promise<Material> {
    const findByFile = await this.materialRepository.findOne({
      where: { file: data.file },
    });
    if (findByFile) return findByFile;

    const material = this.materialRepository.create(data);
    return this.materialRepository.save(material);
  }

  async findAll(): Promise<Material[]> {
    return this.materialRepository.find();
  }

  async findOne(id: string): Promise<Material> {
    const material = await this.materialRepository.findOne({ where: { id } });
    if (!material)
      throw new NotFoundException(`Material with ID "${id}" not found`);
    return material;
  }

  async update(id: string, data: Partial<Material>): Promise<Material> {
    const material = await this.findOne(id);
    Object.assign(material, data);
    return this.materialRepository.save(material);
  }

  async remove(id: string): Promise<void> {
    const result = await this.materialRepository.delete(id);
    if (result.affected === 0)
      throw new NotFoundException(`Material with ID "${id}" not found`);
  }
}
