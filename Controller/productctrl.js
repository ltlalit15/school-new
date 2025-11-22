const Product = require("../Model/productmodel.js");
const upload = require("../Middileware/Multer.js")

//create product
const createproduct = async (req, res) => {
  const {   name,  category,  price, quantity, brand, description,warrantyPeriod , sku ,device} = req.body;
  const images = req.files;

  if (!name || !category || !price || !quantity || !brand || !description|| !warrantyPeriod || !sku || !device ){
    return res.status(400).json({ message: "Please fill all the fields" });
  }
  try {
    const imageUrls = images.map(file => file.path);
    
    const newProduct = new Product({
      name,
      category,
      price,
      quantity,
      brand,
      description,
      warrantyPeriod,
      sku,
      device,
      images: imageUrls,
    });

    const data = await newProduct.save();

    if (data) {
      return res.status(200).json({ message: "Product created successfully", success: true });
    } else {
      return res.status(400).json({ message: "Product creation error" });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

//get product
 const getproduct= async(req,res)=>{
  const response= await Product.find({})
      const count= response.length
    try{
      if(response){
        return res.status(200).json({ message: "product fetch successfully", count,success:true, data:response });
      }else{
        return res.status(400).json({ message: "error" });
      }
    }catch(error){
      console.log(error)
      return res.status(500).json({ message: "internal server error" });
    }
}

//get single product
 const singleproduct = async(req,res)=>{
  const response= await Product.findOne({_id:req.params.sid})
  // console.log(response)
    try{
      if(response){
        return res.status(200).json({ message: "product fetch successfully", success:true, data:response });
      }else{
        return res.status(400).json({ message: "error" });
      }
    }catch(error){
      console.log(error)
      return res.status(500).json({ message: "internal server error" });
    }
}

//delete product
const deleteproduct=async(req,res)=>{
  const response= await Product.findByIdAndDelete({_id:req.params.did})
  // console.log(response)
    try {
      if(response){
        return res.status(200).json({ message: "product Delete successfully", success:true, data:response });
      }else{
        return res.status(400).json({ message: "error" });
      }
    } catch(error){
      console.log(error)
      return res.status(500).json({ message: "internal server error" });
    }
}

//update product
const Updateproduct = async (req, res) => {
  const { name,brand,sku,category ,price,device ,quantity, description, images,warrantyPeriod } = req.body;
  const { uid } = req.params;
   console.log(uid)
  if (!uid) {
    return res.status(400).json({ message: "Product ID is required" });
  }

  try {
    const updatedProduct = await Product.findByIdAndUpdate(
      uid,
      {name,brand,sku,category ,price,device ,quantity, description, images,warrantyPeriod  },
      { new: true, runValidators: true }
    );

    if (updatedProduct) {
      return res.status(200).json({ message: "Product updated successfully", success: true, data: updatedProduct });
    } else {
      return res.status(400).json({ message: "Error updating product" });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: "Internal server error" });
  }
}


module.exports = { createproduct ,getproduct, singleproduct,deleteproduct,Updateproduct};
