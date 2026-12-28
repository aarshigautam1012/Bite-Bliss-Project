var express = require('express')

var ejs = require('ejs');
var bodyParser = require('body-parser');
var mysql = require('mysql2');
var session = require('express-session');
require('dotenv').config();

var db = mysql.createPool({
    host: process.env.MYSQLHOST,
    user: process.env.MYSQLUSER,
    password: process.env.MYSQLPASSWORD,
    port: process.env.MYSQLPORT,
    database: process.env.MYSQLDATABASE,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

var app = express();

app.use(express.static('public'));

app.set('view engine','ejs');

app.listen(8080);

app.use(bodyParser.urlencoded({extended:true}));
app.use(session({secret:"secret"}))

function isProductInCart(cart,id){

   for(let i=0; i<cart.length; i++){
      if(cart[i].id == id){
         return true;
      }
   }

   return false;
}

function calculateTotal(cart, req) {

    let total = 0;

    for (let i = 0; i < cart.length; i++) {
        total += Number(cart[i].price) * Number(cart[i].quantity);
    }

    req.session.total = Number(total.toFixed(2));

    return req.session.total;
}





// localhost:8080

app.get('/', function(req, res) {

    var con = db;

    con.query("SELECT * FROM products", (err, result) => {

        if (err) {
            console.log(err);
            
            return res.status(500).send("Database error");
        }

        var today = new Date().getDay();

        res.render('pages/index', {
            result: result,
            today: today
        });

        
    });

});

app.post('/add_to_cart', function(req, res) {

    var id = req.body.id;

    var con = db;

    con.query("SELECT * FROM products WHERE id = ?", [id], (err, result) => {

        if (err || result.length === 0) {
            console.log(err);
            
            return res.status(500).send("Product not found");
        }

        var item = result[0];
        var today = new Date().getDay();

        var price = Number(item.price);
        var discount = 0;

        if (today === 3 && item.offer_category === 'Pizza Days') {
            discount = 15;
        }

        if (today === 4 && item.offer_category === 'Tasty Thursdays') {
            discount = 20;
        }

        var finalPrice;

        if (discount > 0) {
            finalPrice = price * (1 - discount / 100);
        } else {
            finalPrice = item.sale_price
                ? Number(item.sale_price)
                : price;
        }

        var product = {
            id: item.id,
            name: item.name,
            price: finalPrice,
            sale_price: null,
            quantity: 1,
            image: item.image
        };

        if (!req.session.cart) {
            req.session.cart = [];
        }

        var cart = req.session.cart;

        if (!isProductInCart(cart, id)) {
            cart.push(product);
        }

        calculateTotal(cart, req);

        
        res.redirect('/cart');

    });

});

app.get('/cart', function(req, res) {

    var cart = req.session.cart || [];
    var total = req.session.total || 0;

    res.render('pages/cart', {
        cart: cart,
        total: total
    });

});

app.post('/remove_product',function(req,res){

   var id = req.body.id;
   var cart = req.session.cart;

   for(let i=0; i<cart.length; i++){
      if(cart[i].id == id){
         cart.splice(i, 1);
         break;
      }
   }

   //re-calculate
   calculateTotal(cart,req);
   res.redirect('/cart');

});

app.post('/edit_product_quantity', function(req, res) {

    var id = req.body.id;
    var increase_btn = req.body.increase_product_quantity_btn;
    var decrease_btn = req.body.decrease_product_quantity_btn;

    var cart = req.session.cart || [];

    for (let i = 0; i < cart.length; i++) {

        if (cart[i].id == id) {

            if (increase_btn) {
                cart[i].quantity = parseInt(cart[i].quantity) + 1;
            }

            if (decrease_btn && cart[i].quantity > 1) {
                cart[i].quantity = parseInt(cart[i].quantity) - 1;
            }

            break;
        }
    }

    calculateTotal(cart, req);

    res.redirect('/cart');

});


app.get('/checkout', function(req, res) {

    var cart = req.session.cart || [];

    if (cart.length === 0) {
        return res.redirect('/products');
    }

    calculateTotal(cart, req);

    var total = req.session.total;

    res.render('pages/checkout', {
        total: total
    });

});


app.post('/place_order', function(req, res) {
    var name = req.body.name;
    var email = req.body.email;
    var phone = req.body.phone;
    var city = req.body.city;
    var address = req.body.address;
    var cost = req.session.total;
    var status = "not paid";
    var date = new Date();
    var products_ids = "";
    var id = Date.now();

    req.session.order_id = id;

    var cart = req.session.cart;

    for (let i = 0; i < cart.length; i++) {
        products_ids = products_ids + "," + cart[i].id;
    }

    db.getConnection((err, con) => {
        var connectionReleased = false;
        

        function releaseConnection() {
            if (!connectionReleased) {
                connectionReleased = true;
                con.release();
            }
        }
        if (err) {
            console.log(err);
            return res.status(500).send("Database connection error");
        }

        var query = "INSERT INTO orders (id,cost,name,email,status,city,address,phone,date,products_ids) VALUES ?";
        var values = [
            [id, cost, name, email, status, city, address, phone, date, products_ids]
        ];

        con.query(query, [values], (err, result) => {
            if (err) {
                console.log(err);
                releaseConnection();
                return res.status(500).send("Order could not be saved");
            }

            var completed = 0;
            var failed = false;

            if (cart.length === 0) {
                releaseConnection();
                return res.redirect('/payment');
            }

            for (let i = 0; i < cart.length; i++) {
                var itemQuery = "INSERT INTO order_items (order_id,product_id,product_name,product_price,product_image,product_quantity,order_date) VALUES ?";
                var itemValues = [
                    [id, cart[i].id, cart[i].name, cart[i].price, cart[i].image, cart[i].quantity, new Date()]
                ];

                con.query(itemQuery, [itemValues], (err, result) => {
                    if (err) {
                        if (!failed) {
                            failed = true;
                            console.log(err);
                            releaseConnection();
                            return res.status(500).send("Order items could not be saved");
                        }
                    return;
                    }

                    if (failed) {
                        return;
                    }

                    completed++;

                    if (completed === cart.length) {
                        releaseConnection();
                        res.redirect('/payment');
                    }
                });
            }
        });
    });
});


app.get('/payment', function(req, res) {

    var cart = req.session.cart || [];

    if (cart.length === 0) {
        return res.redirect('/products');
    }

    calculateTotal(cart, req);

    var total = req.session.total;

    res.render('pages/payment', {
        total: req.session.total,
        paypalClientId: process.env.PAYPAL_CLIENT_ID
    });

});


app.get("/verify_payment", function(req, res) {
    var transaction_id = req.query.transaction_id;
    var order_id = req.session.order_id;

    db.getConnection((err, con) => {
        if (err) {
            console.log(err);
            return res.status(500).send("Database connection error");
        }

        var query = "INSERT INTO payments (order_id,transaction_id,date) VALUES (?, ?, ?)";
        var values = [order_id, transaction_id, new Date()];

        con.query(query, values, (err, result) => {
            if (err) {
                console.log(err);
                con.release();
                return res.status(500).send("Payment could not be saved");
            }

            con.query(
                "UPDATE orders SET status='paid' WHERE id=?",
                [order_id],
                (err, result) => {
                    con.release();

                    if (err) {
                        console.log(err);
                        return res.status(500).send("Order status could not be updated");
                    }

                    res.redirect('/thank_you');
                }
            );
        });
    });
});


app.get("/thank_you",function(req,res){

   var order_id = req.session.order_id;
   res.render("pages/thank_you",{order_id:order_id})
})


app.get('/single_product', function(req, res) {
    var id = req.query.id;

    var query = "SELECT * FROM products WHERE id = ?";

    db.query(query, [id], (err, result) => {
        if (err) {
            console.log(err);
            return res.status(500).send("Could not load product");
        }

        res.render('pages/single_product', {result: result});
    });
});



app.get('/products', function(req, res) {

    var con = db;

    var offer = req.query.offer;
    var search = req.query.search;

    var query = "SELECT * FROM products";
    var values = [];
    var conditions = [];

    if (offer === 'Pizza Days' || offer === 'Tasty Thursdays') {
        conditions.push("offer_category = ?");
        values.push(offer);
    }

    if (search) {
        conditions.push("name LIKE ?");
        values.push("%" + search + "%");
    }

    if (conditions.length > 0) {
        query += " WHERE " + conditions.join(" AND ");
    }   

    con.query(query, values, (err, result) => {

        if (err) {
            console.log(err);
            
            return res.status(500).send("Database error");
        }

        const today = new Date().getDay();

        result.forEach(item => {
            item.offer_discount = 0;

            if (today === 3 && item.offer_category === 'Pizza Days') {
                item.offer_discount = 15;
            }

            if (today === 4 && item.offer_category === 'Tasty Thursdays') {
                item.offer_discount = 20;
            }

            if (item.offer_discount > 0) {
                item.final_price = (
                    Number(item.price) * (1 - item.offer_discount / 100)
                ).toFixed(2);
            } else {
                item.final_price = item.sale_price
                    ? Number(item.sale_price).toFixed(2)
                    : Number(item.price).toFixed(2);
            }
        });

        res.render('pages/products', {
            result: result
        });

        
    });

});


app.get('/about',function(req,res){
   
   res.render('pages/about');
});


