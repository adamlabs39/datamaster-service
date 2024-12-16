import { z } from "zod";

/**
 * 
 * @param {Request} request 
 * @param {Response} respopnse 
 * @param {import("express").NextFunction} nextFunction 
 */
export function globalValidationMiddleware(request, respopnse, nextFunction){
    try{
        const body = request.body;
        if(!body) nextFunction();
        for(const key in body) {
            validate(body[key], key);
        }
        nextFunction();
    }catch(error){
        throw error;
    }
}

function validate(object, key){
    const notBlank = z.string().refine(value => value.trim() !== "", {
        message: `${key} tidak boleh blank`
    });
    notBlank.parse(object);
}