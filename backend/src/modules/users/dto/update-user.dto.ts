import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

/** Only the display name can be changed here; email, password and access are managed in center-cms. */
export class UpdateUserDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name: string;
}
