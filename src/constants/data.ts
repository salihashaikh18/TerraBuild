export const ROLES = [
 {id:'owner',name:'Land Owner',nav:['Land Listings','Verification','Offers','Joint Development','Agreements','Site Visits','Payments','Resale']},
 {id:'developer',name:'Developer',nav:['Land Search','Projects','Approvals','Inventory','Construction','Contractors','CRM','Bookings','Payments','Analytics']},
 {id:'buyer',name:'Buyer',nav:['Property Discovery','Wishlist','Comparison','Site Visits','Bookings','Installments','Payments','Construction Updates']},
 {id:'investor',name:'Investor',nav:['Opportunities','Due Diligence','Investments','Project Progress','Reports','Statements']},
 {id:'broker',name:'Broker',nav:['Listings','Leads','Clients','Site Visits','Bookings','Commissions','Referrals']},
 {id:'contractor',name:'Contractor',nav:['Assigned Projects','Work Orders','Tasks','Materials','Site Reports','Milestones','Quality Checks','Payments']},
 {id:'legal',name:'Legal Advisor / Verifier',nav:['Assigned Documents','Ownership Checks','Approval Verification','Agreement Review','Comments']},
 {id:'admin',name:'Admin',nav:['User Management','Verification','Listings','Projects','Payments','Disputes','Fraud Monitoring','Audit Logs']}
];
export const slug = (s:string) => s.toLowerCase().replaceAll(' ','-');
export const HERO_IMAGES = ['https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=2200&q=85','https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=2200&q=85'];
export interface Property { id:string; title:string; location:string; price:number; area:string; type:string; image:string; tag:string; }
export const PROPERTIES:Property[] = [
 {id:'greenwood',title:'Greenwood Meadows',location:'Devanahalli, Bengaluru',price:4500000,area:'1,500 sq.ft',type:'Residential plot',image:'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=85',tag:'Residential land'},
 {id:'palm',title:'Palm Grove Residences',location:'Sarjapur Road, Bengaluru',price:12500000,area:'2,400 sq.ft',type:'4 bedroom villa',image:'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=900&q=85',tag:'Premium villas'},
 {id:'horizon',title:'The Horizon Business Park',location:'Whitefield, Bengaluru',price:8500000,area:'1,800 sq.ft',type:'Commercial space',image:'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=900&q=85',tag:'Commercial'}
];
export const money = (n:number) => n >= 10000000 ? `₹${(n/10000000).toFixed(2)} Cr` : `₹${(n/100000).toFixed(0)} L`;
