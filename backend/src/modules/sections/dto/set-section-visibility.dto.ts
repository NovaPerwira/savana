import { IsBoolean } from 'class-validator';

export class SetSectionVisibilityDto {
  /** true = hide the section on the website, false = show it again. */
  @IsBoolean()
  hidden: boolean;
}
