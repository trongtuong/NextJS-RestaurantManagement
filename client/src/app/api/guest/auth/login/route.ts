import { cookies } from "next/headers";
import Jwt from "jsonwebtoken";
import { HttpError } from "@/lib/http";
import { GuestLoginBodyType } from "@/schemaValidations/guest.schema";
import guestApiRequest from "@/apiRequests/guest";

export async function POST(request: Request){
    const body = (await request.json()) as GuestLoginBodyType
    const cookieStore = await cookies()
    try {
        const {payload} = await guestApiRequest.sLogin(body)
        const {accessToken, refreshToken} = payload.data
        const decodeAccessToken = Jwt.decode(accessToken) as {exp: number}
        const decodeRefreshToken = Jwt.decode(refreshToken) as {exp: number}
        
        cookieStore.set('accessToken', accessToken,{
            path: '/',
            httpOnly: true,
            sameSite: 'lax',
            secure: true,
            expires: decodeAccessToken.exp * 1000
        });

        cookieStore.set('refreshToken', refreshToken,{
            path: '/',
            httpOnly: true,
            sameSite: 'lax',
            secure: true,
            expires: decodeRefreshToken.exp * 1000
        });

        return Response.json(payload)
    } catch (error) {
        if(error instanceof HttpError){
            return Response.json(error.payload, {
                status: error.status
            })
        }else{
            return Response.json({
                messase: 'Có lỗi xảy ra',
            },{
                status: 500
            })
        }
        
    }
}