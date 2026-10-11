import { IsNotEmpty } from 'class-validator';

export class CreateLocationDto {
  @IsNotEmpty()
  readonly name: string;

  readonly street: string;

  readonly number: string;

  readonly postalCode: string;

  readonly city: string;

  readonly capacity: number;
}
