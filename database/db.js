import mongoose from "mongoose";

const connectToDB = async () => {
  try {
    await mongoose.connect(process.env.URI);
    console.log("✅ Conexión exitosa a MongoDB Atlas");
  } catch (error) {
    console.error("❌ Error al conectar a MongoDB:", error.message);
    throw error;
  }
};

export default connectToDB;