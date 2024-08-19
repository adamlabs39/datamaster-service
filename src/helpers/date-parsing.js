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
    tanggal_lahir: parseDateString(data.tanggal_lahir),
  };
}

export { parseData };
