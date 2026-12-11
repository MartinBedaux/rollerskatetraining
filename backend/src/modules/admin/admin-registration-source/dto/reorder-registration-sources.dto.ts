import { IsArray, IsInt, ArrayMinSize } from 'class-validator';

export class ReorderRegistrationSourcesDto {
  @IsArray()
  @ArrayMinSize(1)
  @IsInt({ each: true })
  ids!: number[];
}
