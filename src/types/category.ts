// A category as the app uses it. Database ids are bigint numbers; the app
// stores them as strings so they match Expo Router's string route params.
export type Category = {
  id: string;
  name: string;
  image: string;
};
