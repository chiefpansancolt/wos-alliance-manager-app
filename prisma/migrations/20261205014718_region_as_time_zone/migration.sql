-- The six old regions become the closest time zone, so no chief loses its region.
ALTER TABLE "Chief" ALTER COLUMN "region" TYPE TEXT USING (
  CASE "region"::text
    WHEN 'na_east' THEN 'America/New_York'
    WHEN 'na_west' THEN 'America/Los_Angeles'
    WHEN 'eu' THEN 'Europe/Paris'
    WHEN 'asia' THEN 'Asia/Shanghai'
    WHEN 'sa' THEN 'America/Sao_Paulo'
    WHEN 'oceania' THEN 'Australia/Sydney'
  END
);

-- DropEnum
DROP TYPE "Region";
