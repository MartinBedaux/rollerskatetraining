import { IsInt, Min, NotEquals } from 'class-validator';

export class AdjustCreditsDto {
  @IsInt()
  @Min(1)
  userId!: number;

  @IsInt()
  @NotEquals(0)
  amount!: number;
}
