/* Apply the seasonal palette before first paint. Keep in sync with src/theme/palettes.ts. */
(function () {
  var FALLBACK = '01';

  function getPaletteId(date) {
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Los_Angeles',
        year: 'numeric',
        month: 'numeric',
        day: 'numeric',
      }).formatToParts(date || new Date());

      var month = 0;
      var day = 0;
      for (var i = 0; i < parts.length; i += 1) {
        if (parts[i].type === 'month') month = Number(parts[i].value);
        if (parts[i].type === 'day') day = Number(parts[i].value);
      }

      if (!month || !day) return FALLBACK;

      var monthDay = month * 100 + day;
      if (monthDay >= 1117 || monthDay <= 214) return '01';
      if (monthDay >= 215 && monthDay <= 517) return '03';
      if (monthDay >= 518 && monthDay <= 817) return '02';
      if (monthDay >= 818 && monthDay <= 1116) return '04';
      return FALLBACK;
    } catch (error) {
      return FALLBACK;
    }
  }

  document.documentElement.setAttribute('data-palette', getPaletteId(new Date()));
})();
