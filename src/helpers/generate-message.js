export function generateSuccessResponse(message, payload){
    return {
        message, payload
    }
}

/**
 * 
 * @param {string} error 
 * @param {string} type 
 * @param {string} message 
 */
export function generateErrorResponse(error, type, message){
    return {
        message: error,
        errors: [
            {
                type, message
            }
        ]
    }
}