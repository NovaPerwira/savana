import { Transform } from 'class-transformer';
import { IsBoolean, IsInt, IsOptional, IsString, Matches, MaxLength } from 'class-validator';

/** Query of `GET /admin/traffic`: a preset length in days, or a custom `from`/`to` (YYYY-MM-DD). Invalid values fall back to 28 days. */
export class TrafficQueryDto {
  @IsOptional()
  @Transform(({ value }) => (value === '' || value === undefined ? undefined : Number(value)))
  @IsInt()
  days?: number;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  from?: string;

  @IsOptional()
  @IsString()
  @MaxLength(10)
  to?: string;

  /** Drop the 30-minute cache and ask Google again. */
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true' || value === '1')
  @IsBoolean()
  refresh?: boolean;
}

export class SaveTrafficSettingsDto {
  /** GA4 property id, digits only (an optional `properties/` prefix is accepted). */
  @IsOptional()
  @IsString()
  @Matches(/^(?:properties\/)?\d{5,15}$/, { message: 'The Google Analytics property id is a number, e.g. 123456789.' })
  ga_property_id?: string | null;

  /** Search Console property: `sc-domain:example.com` or a full URL such as `https://example.com/`. */
  @IsOptional()
  @IsString()
  @MaxLength(255)
  @Matches(/^(?:sc-domain:[A-Za-z0-9.-]+|https?:\/\/\S+)$/, { message: 'Use sc-domain:example.com or the full URL, e.g. https://example.com/.' })
  gsc_site?: string | null;

  /** Contents of the service account key file (JSON). Checked, then stored in the private data folder. */
  @IsOptional()
  @IsString()
  @MaxLength(12000, { message: 'That key file is too large.' })
  key_json?: string | null;
}
