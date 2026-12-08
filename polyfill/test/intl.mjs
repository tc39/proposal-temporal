import Demitasse from '@pipobscure/demitasse';
const { describe, it } = Demitasse;

import { strict as assert } from 'assert';
const { equal } = assert;

import { PlainDate, PlainYearMonth, PlainMonthDay } from '../lib/temporal.mjs';

// The polyfill builds its Intl.DateTimeFormat lazily from the options the
// caller passed. It must not substitute the widths that the locale's resolved
// pattern happens to use: in zh-CN, `month: 'long'` selects the numeric `y年M月d日`
// pattern, so a resolvedOptions()-based clone would silently format a numeric
// month. Compare against Intl.DateTimeFormat with the very same options.
const LOCALES = ['zh-CN', 'zh-TW', 'ja-JP', 'ko-KR', 'en-US'];

function intlFormat(locale, options, utcDate) {
  return new Intl.DateTimeFormat(locale, Object.assign({ timeZone: 'UTC' }, options)).format(utcDate);
}

function supported(locale) {
  return Intl.DateTimeFormat.supportedLocalesOf(locale).length > 0;
}

describe('toLocaleString preserves requested month width', () => {
  const date = PlainDate.from('2024-12-25');
  const yearMonth = PlainYearMonth.from({ calendar: 'gregory', year: 2024, month: 12, day: 1 });
  const monthDay = PlainMonthDay.from({ calendar: 'gregory', monthCode: 'M12', day: 25 });
  const dateUTC = new Date(Date.UTC(2024, 11, 25));
  const yearMonthUTC = new Date(Date.UTC(2024, 11, 1));

  for (const locale of LOCALES) {
    if (!supported(locale)) continue;

    it(`PlainDate, ${locale}`, () => {
      const options = { year: 'numeric', month: 'long', day: 'numeric' };
      equal(date.toLocaleString(locale, options), intlFormat(locale, options, dateUTC));
    });

    it(`PlainYearMonth, ${locale}`, () => {
      const options = { calendar: 'gregory', year: 'numeric', month: 'long' };
      equal(yearMonth.toLocaleString(locale, options), intlFormat(locale, options, yearMonthUTC));
    });

    it(`PlainMonthDay, ${locale}`, () => {
      const options = { calendar: 'gregory', month: 'long', day: 'numeric' };
      equal(monthDay.toLocaleString(locale, options), intlFormat(locale, options, dateUTC));
    });

    it(`PlainDate with a short month, ${locale}`, () => {
      const options = { year: 'numeric', month: 'short', day: 'numeric' };
      equal(date.toLocaleString(locale, options), intlFormat(locale, options, dateUTC));
    });
  }
});
