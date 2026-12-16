import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class CreateSectionServicesDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  title: string;
}
