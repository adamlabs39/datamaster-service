export default class Result {
  static responseWithPaginate(message, pagination, data) {
    return {
      message: message,
      properties: pagination,
      payload: data,
    };
  }
}
