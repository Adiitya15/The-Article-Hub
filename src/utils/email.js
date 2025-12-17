const nodemailer = require('nodemailer')
const ejs = require('ejs')
const path = require('path')

//configure transporter
    const transporter = nodemailer.createTransport({
    service:'gmail',
    auth: {
        user: process.env.USER_EMAIL,
        pass: process.env.USER_PASSWORD
    }
  })
const sendEmail = async ({ to, subject, templateName, data }) => {
  try {
    //Load EJS file
    const templatePath = path.join(__dirname, `../views/emails/${templateName}.ejs`)
    const html = await ejs.renderFile(templatePath, data);

    

    //sends email
    await transporter.sendMail({
        from:process.env.USER_EMAIL,
        to,
        subject,
        html
    })
    console.log('email send succesfully')
   }catch(err){
    console.error('email sending failed:',err)
    }
}

module.exports=sendEmail

