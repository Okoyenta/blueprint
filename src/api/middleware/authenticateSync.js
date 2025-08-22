import { getAuth } from "firebase-admin/auth";

const authenticateSycn = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized. Token missing." });
  }

  const idToken = authHeader.split("Bearer ")[1];

  try {
    const decodedToken = await getAuth().verifyIdToken(idToken);
    req.user = decodedToken; // Attach Firebase user info (uid, email, etc.)
    next();
  } catch (error) {
    return res.status(403).json({ error: "Forbidden. Invalid or expired token." });
  }
};

export default authenticateSycn;
