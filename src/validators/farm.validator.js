const { z, text, optionalText } = require('./common');

const farm = z.strictObject({
    name: text(100),
    province: text(100),
    areaHa: z.number().positive().max(100_000_000).nullable(),
    latitude: z.number().min(-90).max(90).nullable(),
    longitude: z.number().min(-180).max(180).nullable(),
});

const plot = z.strictObject({
    name: text(100),
    areaHa: z.number().positive().max(100_000_000).nullable(),
    soilType: optionalText(100),
});

module.exports = {
    createFarmSchema: farm.partial().required({ name: true, province: true }),
    updateFarmSchema: farm.partial(),
    createPlotSchema: plot.partial().required({ name: true }),
    updatePlotSchema: plot.partial(),
};
