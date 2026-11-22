import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('contact_messages')
export class ContactMessage {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ length: 100 })
  name!: string;

  @Column({ length: 254 })
  email!: string;

  @Column({ length: 150 })
  subject!: string;

  @Column({ type: 'text' })
  message!: string;

  @Column({ type: 'datetime', nullable: true })
  mailSentAt!: Date | null;

  @CreateDateColumn({ type: 'datetime' })
  createdAt!: Date;
}
