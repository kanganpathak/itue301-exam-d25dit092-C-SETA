const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(
      `[NOTIFY] start ${new Date().toISOString()} | trackingId=${trackingId} destination=${destinationCity} email=${email}`
    );
    await new Promise((r) => setTimeout(r, 2000));
    console.log(
      `[NOTIFY] done ${new Date().toISOString()} | trackingId=${trackingId} destination=${destinationCity} email=${email}`
    );
  } catch (err) {
    console.error(`[NOTIFY] error ${new Date().toISOString()} | ${err.message}`);
  }
});
