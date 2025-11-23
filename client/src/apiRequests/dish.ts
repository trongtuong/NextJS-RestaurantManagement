import http from "@/lib/http";
import {
  CreateDishBodyType,
  DishListResType,
  DishResType,
  UpdateDishBodyType,
} from "@/schemaValidations/dish.schema";
import next from "next";

const prefix = "dishes";

export const dishApiRequest = {
  list: () => http.get<DishListResType>(`${prefix}`, {next: { tags: ['dishes']}}),
  addDish: (body: CreateDishBodyType) =>
    http.post<DishResType>(`${prefix}`, body),
  getDish: (id: number) => http.get<DishResType>(`${prefix}/${id}`),
  updateDish: (id: number, body: UpdateDishBodyType) =>
    http.put<DishResType>(`${prefix}/${id}`, body),
  deleteDish: (id: number) => http.delete<DishResType>(`${prefix}/${id}`),
};
