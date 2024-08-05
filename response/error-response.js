// Fungsi khusus untuk respons error
export default function errorResponse(message) {
  return {
    status: "error",
    message: message,
  };
}
