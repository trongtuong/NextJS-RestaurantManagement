import { mediaApiRequest } from "@/apiRequests/media"
import { useMutation, useQuery } from "@tanstack/react-query"

export const useUploadMediaMutation = () =>{
    return useMutation({
        mutationFn: mediaApiRequest.upload
    })
}