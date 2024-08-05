// Fungsi khusus untuk respons sukses
export default function successResponse(message, data) {
  if (!data) {
    return {
      status: "success",
      message: message,
    };
  } else {
    return {
      status: "success",
      message: message,
      data: data,
    };
  }
}
