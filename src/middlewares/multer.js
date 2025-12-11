
const multer = require('multer')
const path = require('path')

//configure storage engine and filename
const storage = multer.diskStorage({
    destination: path.join(__dirname, '../uploads'),
    filename: function(req,file,cb){
        const uniqueName = path.parse(file.originalname).name+'-'+Date.now()+path.extname(file.originalname)
        cb(null, uniqueName)
    }
})

const fileFilter = (req,file,cb)=>{
        // const fileTypes =/jpg|png|pdf|jpeg/ //regular expression only containing these files
        // const ext = path.extname(file.originalname).toLowerCase() //returns .png
        const fileTypes = ['image/jpeg', 'image/png', 'application/pdf'];
        const mime = file.mimetype //returns application/pdf
        // console.log('Ext:', ext, '| Mime:', mime);
        if(fileTypes.includes(file.mimetype)){
            cb(null,true)  //acccept file
        }else{
            cb(new Error("Only JPG, PNG and pdf files are allowed")) //reject file
        }
        
    }
//upload middleware
const upload = multer({
    storage:storage,
    limits:{fileSize:1*1024*1024},
    fileFilter
})

//wrapping upload inside uploadWithMinSize for min file limit
// const uploadWithMinSize = (req, res, next) => {
 
//     const MIN_PDF_SIZE = 10 * 1024;  
//     const MAX_IMG_SIZE = 50 * 1024; 
//     if (req.file && req.file.size < MIN_SIZE) {
//       return res.status(400).json({ message: 'File must be at least 10 KB' });
//     }

//    next();
//   };


module.exports=upload