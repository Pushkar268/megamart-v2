# MegaMart User Guide

## Overview

MegaMart is a retail management application used for:

- Product management
- Inventory tracking
- Sales billing
- Purchase order creation and receiving
- Customer and supplier master management
- User access control
- Business reports

This guide is written for daily users of the application.

## Login

1. Open the MegaMart application in your browser.
2. Enter your username or email.
3. Enter your password.
4. Click `Login`.

If you cannot log in:

- Check your email and password
- Confirm your user is active
- Ask an Admin to verify your access

## Main Modules

The application contains the following modules:

- `Products`
- `Inventory`
- `Purchase Orders`
- `Masters`
- `Sales`
- `Users`
- `Reports`

Your visible modules depend on the access given to your user account.

## Products

Use the `Products` module to create, search, and edit items sold in the store.

### Create Product

Enter the following details:

- SKU
- Product Name
- Barcode
- Barcode Type
- Selling Price
- Cost
- Tax %

Then click `Create Product`.

### Edit Product

1. Open the `Products` page.
2. Search for the item if needed.
3. Click `Edit`.
4. Update the required fields.
5. Save the changes.

### Product Search

The product list includes a search bar. Use it to search by:

- Product name
- SKU
- Barcode

### Product Summary

The dashboard shows:

- Total Products
- Stock Units
- Inventory Value

## Inventory

Use the `Inventory` module to review stock quantities and adjustments.

### Key Functions

- View stock quantity by product
- Check available stock
- Review updated stock after purchase receiving
- Track stock impact after sales

Inventory is automatically updated when:

- A purchase order is received
- A sale is completed
- A manual stock adjustment is posted

## Sales

Use the `Sales` module for billing and checkout.

### Customer Section

You can enter:

- Customer Name
- Mobile Number

If a customer mobile number is entered and does not already exist in the database, the system can create that customer automatically in Customer Master.

When typing customer details, matching customers may appear for selection.

### Scan / Add

The sales entry area supports:

- Barcode scanning
- Manual barcode entry
- Product name search

This means you can add an item by:

- Scanning the barcode
- Typing the barcode
- Typing the product name

### Cart and Billing

The cart shows:

- Product lines
- Quantity
- Subtotal
- Tax
- Discount
- Total

### Payment Mode

Supported payment modes may include:

- Cash
- Online
- Others

### Cash Sale Handling

When payment mode is `Cash`, the billing area should show:

- Amount Received
- Amount Return

If the received amount is greater than the bill total, the return amount is calculated automatically.

### Checkout

1. Add products to the cart.
2. Enter customer details.
3. Select payment mode.
4. Click `Checkout`.

After checkout:

- Sale is recorded
- Inventory is reduced
- Receipt can be generated or printed

## Receipt

The receipt is designed in retail bill format and can include:

- Store name
- Address
- GST number
- Contact number
- Invoice number
- Date and time
- Product lines
- MRP
- Discount
- Rate
- Quantity
- Amount
- Total quantity
- Total amount
- Total saving

## Purchase Orders

Use the `Purchase Orders` module to create and receive supplier orders.

## Create Purchase Order

Enter:

- Supplier Name
- Supplier Mobile
- Supplier Email
- Notes

Then add one or more item rows with:

- Product
- Quantity
- Unit Cost

Click `Create PO`.

### Supplier Selection

When typing supplier name, matching suppliers can appear in a dropdown or suggestion list.

## Receive Purchase Order

When stock arrives:

1. Open the relevant purchase order.
2. Click `Receive`.
3. Enter receiving details for each line.

### Receiving Details

Capture the following:

- Batch No
- Production Date
- Expiry Date
- Quantity Received
- Unit Cost
- Total Cost

After submission:

- Inventory batches are recorded
- Inventory quantity is updated
- Purchase order status changes based on received quantity

### PO Status

Possible statuses include:

- `SENT`
- `PARTIALLY_RECEIVED`
- `RECEIVED`

## Masters

The `Masters` page contains:

- Customer Master
- Supplier Master

## Customer Master

Customer Master stores:

- Customer Name
- Mobile Number

### Use Cases

- Walk-in customer record
- Repeat customer lookup
- Auto-create customer from sales page

## Supplier Master

Supplier Master stores:

- Supplier Name
- Contact Number
- Address
- GST Number

### Use Cases

- Supplier lookup while creating PO
- Better vendor management
- Consistent PO records

## Users

The `Users` module is used to create users and manage module access.

## Create User

Admins or authorized users can create users with:

- Full Name
- Email
- Password
- Role

Common roles may include:

- `ADMIN`
- `MANAGER`
- `STAFF`

## Access Control

Users can be given module-level permissions.

Depending on configuration, access may be managed as:

- No access
- Read access
- Full access

Typical modules under access control:

- Products
- Inventory
- Sales
- Users
- Reports
- Purchase Orders
- Masters

## Reports

The `Reports` module provides business summaries and operational reports.

### Available Reports

- Sales Summary
- Low Stock Report
- Inventory Valuation
- Payment Mode Summary
- Profit and Loss
- Aging Report

### Sales Summary

Shows:

- Total Orders
- Total Items
- Total Sales
- Total Tax
- Total Discount

### Low Stock Report

Shows products with low quantity for quick replenishment planning.

### Inventory Valuation

Shows estimated stock value based on current quantity and cost.

### Payment Mode Summary

Shows sales breakup by payment mode, such as:

- Cash
- Online
- Others

### Profit and Loss

This report is based on:

- Selling Price
- Cost Price

It helps estimate gross profit by comparing sale value with cost.

### Aging Report

The aging report shows how many days a product has been in the store.

This helps identify:

- Slow-moving items
- Old inventory
- Expiry risk for batch-based products

## Best Practices

- Always maintain correct SKU and barcode
- Use proper customer mobile numbers during sales
- Create supplier records before purchase ordering
- Enter accurate batch and expiry details during PO receiving
- Review low stock and aging reports regularly
- Restrict user access based on role

## Troubleshooting

## If product is not found in sales

- Check whether barcode is correct
- Try searching by product name
- Confirm the product exists in Product Master

## If stock is not updating

- Check whether PO receiving was submitted successfully
- Confirm quantity received was entered
- Verify inventory records for that product

## If module is not visible

- Ask Admin to review your access rights
- Log out and log in again after access change

## If report shows error

- Check the selected date range
- Confirm transactions exist in that period
- Contact Admin if the issue continues

## Admin Notes

Admins should regularly verify:

- User access configuration
- Supplier and customer master quality
- Purchase receiving accuracy
- Product pricing and barcode data
- Report consistency

## Version Note

This guide reflects the currently discussed MegaMart workflow, including:

- Product management
- Barcode support
- Sales and receipt flow
- Customer and supplier masters
- Purchase order receiving with batch tracking
- Reports and access control

If the application UI changes, this guide should be updated accordingly.
