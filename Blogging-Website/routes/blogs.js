// blog routes
const express = require('express');
const Blog = require('../models/Blog');
const router = express.Router();
const multer = require('multer');
const dayjs = require('dayjs'); // ✅ Added for date formatting

// Lets define Storage for storing the uploaded images 
const storage = multer.diskStorage({
    destination: function(res, file, callback){
        callback(null,'./public/uploads/images');
    },
    filename: function(res, file, callback){
        callback(null, Date.now() + file.originalname);
    },
})

// upload parameters for multer for uploading images
const upload = multer({
    storage: storage,
    limits:{
        fileSize: 1024* 1024* 3,
    },
})

router.get('/new', (req, res)=>{
    res.render('new');
})

//  view route 
router.get('/:slug', async (req, res)=>{
    let blog = await Blog.findOne({ slug: req.params.slug });
    
    if(blog){
        // ✅ Ensure tags is always an array
        if (typeof blog.tags === "string") {
            blog.tags = blog.tags.split(",").map(t => t.trim());
        }

        res.render('show', {
            blog: blog,
            formatDate: (date) => dayjs(date).format("DD MMM YYYY, h:mm A") // ✅ Date formatting helper
        });
    } else{
        res.redirect('/');
    }
})

// Routes that handles new posts 
router.post('/', upload.single('image'), async(req, res)=>{
    let blog = new Blog({
        title: req.body.title,
        author: req.body.author,
        description: req.body.description,
        img: req.body.image,
        aboutAuthor: req.body.aboutAuthor,
        twitter: req.body.twitter,
        instagram: req.body.instagram,
        website: req.body.website,
        metaDescription: req.body.metaDescription,
        likeCount: req.body.likeCount,
        tags: req.body.tags, // ✅ string or array, handled on view route
        metaKeywords: req.body.metaKeywords,
    });

    try{
        blog = await blog.save();
        res.redirect(`blogs/${blog.slug}`);
    }catch(err){
        console.log(err);
    }
});

// route that will handle edit view
router.get('/edit/:id', async(req, res) => {
    let blog = await Blog.findById(req.params.id);
    res.render('edit',{blog:blog});
});

// route that will handle update
router.put('/:id', async(req, res)=>{
    req.blog = await Blog.findById(req.params.id);
    let blog = req.blog;                    

    blog.title = req.body.title;
    blog.author = req.body.author;
    blog.description = req.body.description;
    try{
        blog = await blog.save();
        res.redirect(`/blogs/${blog.slug}`);
    }catch(err){
        console.log(err);
        res.redirect(`/blogs/edit/${blog.id}`, {blog:blog});
    }
})

// route that will handle delete
router.delete('/:id', async(req, res)=>{
    await Blog.findByIdAndDelete(req.params.id);
    res.redirect('/');
})

module.exports = router;
