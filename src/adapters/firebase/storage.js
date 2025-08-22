import { initializeApp, cert } from 'firebase-admin/app';
import { getStorage, getDownloadURL } from 'firebase-admin/storage';
import serviceAccount from '../../config/serviceAccountKey.json' assert { type: 'json' };

// initializeApp({
//   credential: cert(serviceAccount),
//   storageBucket: "ksworks-55fe9.appspot.com"
// });

const bucket = getStorage().bucket();

export { bucket, getDownloadURL };

// Example usage (uncomment to use):
// const options = {
//   destination: "nka.jpg",
//   // Optional precondition options...
// };

// bucket.upload('C:/Users/user/Desktop/My-project/project/src/asset/ks1.jpg')
//   .then((data) => {
//     console.log('File uploaded successfully:', data);
//   })
//   .catch((error) => {
//     console.error('Error uploading file:', error);
//   });

// (async () => {
//   try {
//     const [file] = await bucket.upload('C:/Users/user/Desktop/My-project/project/src/asset/ks1.jpg', options);
//     const downloadURL = await getDownloadURL(file);
//     console.log('File uploaded successfully. Download URL:', downloadURL);
//   } catch (error) {
//     console.error('Error uploading file:', error);
//   }
// })();
