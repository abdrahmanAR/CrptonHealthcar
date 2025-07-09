import { createApi } from 'unsplash-js';

const unsplash = createApi({
  accessKey: process.env.REACT_APP_UNSPLASH_ACCESS_KEY || 'demo-key',
});

export const getRandomImage = async (query: string = 'medical') => {
  try {
    const result = await unsplash.photos.getRandom({
      query,
      orientation: 'portrait',
      count: 1,
    });
    
    if (Array.isArray(result.response)) {
      return result.response[0]?.urls?.regular;
    } else {
      return result.response?.urls?.regular;
    }
  } catch (error) {
    console.error('Error fetching image from Unsplash:', error);
    return null;
  }
};

export const searchImages = async (query: string, page: number = 1) => {
  try {
    const result = await unsplash.search.getPhotos({
      query,
      page,
      perPage: 20,
      orientation: 'portrait',
    });
    
    return result.response?.results || [];
  } catch (error) {
    console.error('Error searching images:', error);
    return [];
  }
};

export default unsplash;