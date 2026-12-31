/**
 * Classifies vehicles into Licensed vs Non-Licensed (Unlicensed / Container / One-Key)
 * based on the live database's free-text `vehicleLicense` and `plateNo` columns.
 * Handles English, Pashto, Dari, empty strings, zeros, and punctuation placeholders.
 */
const normalizeText = (val) =>
  String(val ?? '')
    .toLowerCase()
    .replace(/ي/g, 'ی')
    .replace(/ى/g, 'ی')
    .replace(/ې/g, 'ی')
    .replace(/ۍ/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/ہ/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();

const NON_LICENSED_PATTERNS = [
  /نه\s*لر/, // Pashto: نه لری / نه لري ("does not have")
  /ندار/, // Dari/Persian: ندارد ("does not have")
  /بدون/, // بدون اسناد / بدون جواز
  /ب[یې]\s*اسناد|ب[یې]\s*جواز/, // بې اسناده / بی اسناد
  /یو\s*ک[یي]ل[یي]/, // Pashto: یوکیلی / یو کیلی ("one-key" unlicensed car)
  /یک\s*کلید|یو\s*کلید/, // Dari/Pashto: یک کلید
  /کانټینر|کانتینر|کاتینر|کاټینر/, // Container car
  /^(no|none|n\/a|na|nil|null|unlicensed|non[- ]?licensed|no license|container|one[- ]?key)$/,
];

const OFFICIAL_DOC_PATTERN = /پلیټ|پلیت|مکتوب|سټیکر|ستیکر|جواز|اسناد|plate|maktoob|sticker|licensed/;

export function isVehicleNonLicensed(vehicle) {
  if (!vehicle) return false;
  const lic = normalizeText(vehicle.vehicleLicense);
  const plate = normalizeText(vehicle.plateNo);

  // Empty, '0', or purely punctuation/dots/stars/dashes (e.g. '...', '....', '*****', '-')
  if (!lic || lic === '0' || /^[.\-*_/\s]+$/.test(lic)) {
    return true;
  }

  if (NON_LICENSED_PATTERNS.some((rx) => rx.test(lic))) {
    return true;
  }

  // Fallback: plateNo explicitly says container and vehicleLicense does not state an official document
  if (/کانټینر|کانتینر|container/.test(plate) && !OFFICIAL_DOC_PATTERN.test(lic)) {
    return true;
  }

  return false;
}

export function isVehicleLicensed(vehicle) {
  return !isVehicleNonLicensed(vehicle);
}
