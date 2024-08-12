function parseDateString(dateString) {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    throw new Error(`Invalid date format: ${dateString}`);
  }
  return date;
}

function parseData(data) {
  return {
    ...data,
    time_pelayanan: parseDateString(data.time_pelayanan),
    // tambahkan field date lain yang perlu dikonversi
  };
}

export { parseData };
