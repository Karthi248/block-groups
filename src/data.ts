export const csvText = `name,category,state,diet,spice,calories
Idli,Breakfast,Tamil Nadu,Veg,1,120
Dosa,Breakfast,Tamil Nadu,Veg,2,170
Pongal,Breakfast,Tamil Nadu,Veg,2,240
Upma,Breakfast,Karnataka,Veg,2,200
Medu Vada,Breakfast,Tamil Nadu,Veg,2,140
Appam,Breakfast,Kerala,Veg,1,120
Puttu,Breakfast,Kerala,Veg,1,210
Idiyappam,Breakfast,Kerala,Veg,1,180
Pesarattu,Breakfast,Andhra Pradesh,Veg,3,190
Poori Masala,Breakfast,Tamil Nadu,Veg,2,350
Sambar Rice,Meal,Tamil Nadu,Veg,3,320
Curd Rice,Meal,Tamil Nadu,Veg,1,260
Lemon Rice,Meal,Karnataka,Veg,2,280
Bisi Bele Bath,Meal,Karnataka,Veg,3,330
Avial,Meal,Kerala,Veg,2,150
Rasam Rice,Meal,Tamil Nadu,Veg,3,250
Hyderabadi Biryani,Meal,Telangana,Non-Veg,4,490
Chettinad Chicken,Meal,Tamil Nadu,Non-Veg,5,380
Kerala Fish Curry,Meal,Kerala,Non-Veg,4,300
Meen Kuzhambu,Meal,Tamil Nadu,Non-Veg,4,280
Gongura Mutton,Meal,Andhra Pradesh,Non-Veg,5,420
Murukku,Snack,Tamil Nadu,Veg,2,150
Banana Chips,Snack,Kerala,Veg,1,160
Mirchi Bajji,Snack,Andhra Pradesh,Veg,4,180
Sundal,Snack,Tamil Nadu,Veg,2,140
Punugulu,Snack,Andhra Pradesh,Veg,2,200
Kothu Parotta,Snack,Tamil Nadu,Non-Veg,4,450
Pazhampori,Snack,Kerala,Veg,1,220
Mysore Pak,Sweet,Karnataka,Veg,1,280
Payasam,Sweet,Kerala,Veg,1,260
Rava Kesari,Sweet,Tamil Nadu,Veg,1,300
Tirunelveli Halwa,Sweet,Tamil Nadu,Veg,1,340
Pootharekulu,Sweet,Andhra Pradesh,Veg,1,230
Adhirasam,Sweet,Tamil Nadu,Veg,1,310
Unni Appam,Sweet,Kerala,Veg,1,200
Filter Coffee,Drink,Tamil Nadu,Veg,1,90
Buttermilk,Drink,Tamil Nadu,Veg,1,40
Tender Coconut,Drink,Kerala,Veg,1,45
Jigarthanda,Drink,Tamil Nadu,Veg,1,250
Sulaimani Tea,Drink,Kerala,Veg,1,50
Neer Mor,Drink,Karnataka,Veg,1,35`;

export type Food = {
  name: string;
  category: string;
  state: string;
  diet: string;
  spice: number;
  calories: number;
};

export function parseFoods(): Food[] {
  const lines = csvText.trim().split("\n").slice(1);
  return lines.map((line) => {
    const [name, category, state, diet, spice, calories] = line.trim().split(",");
    return { name, category, state, diet, spice: Number(spice), calories: Number(calories) };
  });
}