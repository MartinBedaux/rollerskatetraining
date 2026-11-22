import { Body, Controller, Post } from '@nestjs/common';
import { ContactService } from './contact.service.js';
import { CreateContactMessageDto } from './dto/create-contact-message.dto.js';
import { ActionResponse } from '#app/common/types/action-response.interface.js';

@Controller('contact')
export class ContactController {
  constructor(private readonly contactService: ContactService) {}

  @Post()
  create(@Body() dto: CreateContactMessageDto): Promise<ActionResponse> {
    return this.contactService.create(dto);
  }
}
