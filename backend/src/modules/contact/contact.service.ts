import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { ContactMessage } from './entities/contact-message.entity.js';
import { CreateContactMessageDto } from './dto/create-contact-message.dto.js';
import { MailService } from '../mail/mail.service.js';
import { ActionResponse } from '#app/common/types/action-response.interface.js';

@Injectable()
export class ContactService {
  private readonly logger = new Logger(ContactService.name);

  constructor(
    @InjectRepository(ContactMessage)
    private readonly contactRepository: Repository<ContactMessage>,
    private readonly mailService: MailService,
  ) {}

  async create(dto: CreateContactMessageDto): Promise<ActionResponse> {
    const contactMessage = this.contactRepository.create(dto);

    const savedMessage = await this.contactRepository.save(contactMessage);

    try {
      await this.mailService.sendContactMessage(savedMessage);
    } catch (error) {
      this.logger.error(
        `Failed to send contact message ${savedMessage.id}`,
        error instanceof Error ? error.stack : undefined,
      );

      return {
        success: true,
        message: 'Contact request received.',
      };
    }

    savedMessage.mailSentAt = new Date();

    try {
      await this.contactRepository.save(savedMessage);
    } catch (error) {
      this.logger.error(
        `Failed to update mailSentAt for contact message ${savedMessage.id}`,
        error instanceof Error ? error.stack : undefined,
      );
    }

    return {
      success: true,
      message: 'Contact request received.',
    };
  }
}
