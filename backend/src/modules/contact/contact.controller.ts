import { Body, Controller, Post } from '@nestjs/common';
import { ContactService } from './contact.service.js';
import { CreateContactMessageDto } from './dto/create-contact-message.dto.js';
import { ActionResponse } from '#app/common/types/action-response.interface.js';
import { Throttle } from '@nestjs/throttler';

@Controller('contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Throttle({ default: { limit: 3, ttl: 300_000 } })
  @Post()
  create(@Body() dto: CreateContactMessageDto): Promise<ActionResponse> {
    return this.contactService.create(dto);
  }
}
