import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('location')
export class LocationEntity {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column({ nullable: true, default: null })
  street?: string;

  @Column({ nullable: true, default: null })
  number!: string;

  @Column({ name: 'postal_code', nullable: true, default: null })
  postalCode!: string;

  @Column({ nullable: true, default: null })
  city!: string;

  @Column({ type: 'int', nullable: true, default: null })
  capacity!: number | null;
}
