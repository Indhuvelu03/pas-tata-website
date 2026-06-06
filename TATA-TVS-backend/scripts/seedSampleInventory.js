const path = require('path');
const mongoose = require('mongoose');

require('dotenv').config({ path: path.resolve(__dirname, '..', '..', '.env') });

const User = require('../models/User');
const Team = require('../models/Team');
const TVSRack = require('../models/Tvs_Rack');
const TATARack = require('../models/Tata_Rack');
const MasterDescription = require('../models/Materialdesc');

const DEFAULT_PASSWORD = 'pas@123';

const upsertUser = async ({ email, name, role }) => {
  const existingUser = await User.findOne({ email }).select('+password');

  if (existingUser) {
    existingUser.name = name;
    existingUser.role = role;
    existingUser.isActive = true;
    existingUser.password = DEFAULT_PASSWORD;
    return existingUser.save();
  }

  return User.create({
    email,
    name,
    role,
    password: DEFAULT_PASSWORD,
    isActive: true,
  });
};

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const admin = await upsertUser({
    email: 'admin@focus.com',
    name: 'Admin',
    role: 'admin',
  });

  const teamLead = await upsertUser({
    email: 'sample.tl@focus.com',
    name: 'Sample Team Lead',
    role: 'team_leader',
  });

  const siteManager = await upsertUser({
    email: 'sample.sm@focus.com',
    name: 'Sample Site Manager',
    role: 'site_manager',
  });

  const teamMember = await upsertUser({
    email: 'sample.member@focus.com',
    name: 'Sample Auditor',
    role: 'team_member',
  });

  const tvsTeam = await Team.findOneAndUpdate(
    { siteName: 'Sample TVS Chennai' },
    {
      $set: {
        location: 'Chennai Warehouse',
        description: 'Sample TVS audit inventory',
        auditType: 'TVS',
        teamLeader: teamLead._id,
        members: [teamMember._id],
        siteManagers: [siteManager._id],
        status: 'Active',
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  const tataTeam = await Team.findOneAndUpdate(
    { siteName: 'Sample TATA Vellore' },
    {
      $set: {
        location: 'Vellore Store',
        description: 'Sample TATA audit inventory',
        auditType: 'TATA',
        teamLeader: teamLead._id,
        members: [teamMember._id],
        siteManagers: [siteManager._id],
        status: 'Active',
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );

  const masterRows = [
    { partNo: 'TVS-001', description: 'Engine Oil 10W30', ndp: 260, mrp: 320 },
    { partNo: 'TVS-002', description: 'Brake Shoe Kit', ndp: 410, mrp: 520 },
    { partNo: 'TVS-003', description: 'Clutch Cable', ndp: 145, mrp: 190 },
    { partNo: 'TVS-004', description: 'Spark Plug', ndp: 95, mrp: 125 },
    { partNo: 'TVS-005', description: 'Chain Sprocket Kit', ndp: 1380, mrp: 1690 },
    { partNo: 'TVS-006', description: 'Air Filter Foam', ndp: 180, mrp: 240 },
    { partNo: 'TVS-007', description: 'Mirror Assembly LH', ndp: 310, mrp: 390 },
    { partNo: 'TVS-008', description: 'Brake Lever', ndp: 120, mrp: 165 },
    { partNo: 'TVS-009', description: 'Battery 12V', ndp: 1420, mrp: 1850 },
    { partNo: 'TVS-010', description: 'Indicator Front RH', ndp: 220, mrp: 285 },
    { partNo: 'TATA-001', description: 'Oil Filter Assembly', ndp: 380, mrp: 465 },
    { partNo: 'TATA-002', description: 'Air Filter Element', ndp: 520, mrp: 650 },
    { partNo: 'TATA-003', description: 'Brake Pad Set', ndp: 1150, mrp: 1399 },
    { partNo: 'TATA-004', description: 'Fuel Filter', ndp: 610, mrp: 780 },
    { partNo: 'TATA-005', description: 'Wiper Blade Set', ndp: 340, mrp: 430 },
    { partNo: 'TATA-006', description: 'Head Lamp Bulb', ndp: 190, mrp: 250 },
    { partNo: 'TATA-007', description: 'Clutch Plate', ndp: 2450, mrp: 2990 },
    { partNo: 'TATA-008', description: 'Radiator Hose', ndp: 560, mrp: 720 },
    { partNo: 'TATA-009', description: 'Gear Oil 1L', ndp: 430, mrp: 550 },
    { partNo: 'TATA-010', description: 'Door Handle Outer', ndp: 780, mrp: 960 },
  ];

  await Promise.all(
    masterRows.map((row) =>
      MasterDescription.findOneAndUpdate(
        { partNo: row.partNo },
        { $set: { ...row, uploadBatch: 'sample-seed' } },
        { upsert: true, new: true },
      ),
    ),
  );

  const tvsRacks = [
    { rackNo: 'A1', partNo: 'TVS-001', nextQty: 24, location: 'LUBRICANTS', ndp: 260, mrp: 320, materialDescription: 'Engine Oil 10W30' },
    { rackNo: 'A2', partNo: 'TVS-002', nextQty: 12, location: 'PARTS', ndp: 410, mrp: 520, materialDescription: 'Brake Shoe Kit' },
    { rackNo: 'B1', partNo: 'TVS-003', nextQty: 35, location: 'SPARES', ndp: 145, mrp: 190, materialDescription: 'Clutch Cable' },
    { rackNo: 'B2', partNo: 'TVS-004', nextQty: 60, location: 'SPARES', ndp: 95, mrp: 125, materialDescription: 'Spark Plug' },
    { rackNo: 'C1', partNo: 'TVS-005', nextQty: 9, location: 'KIT', ndp: 1380, mrp: 1690, materialDescription: 'Chain Sprocket Kit' },
    { rackNo: 'C2', partNo: 'TVS-006', nextQty: 28, location: 'PARTS', ndp: 180, mrp: 240, materialDescription: 'Air Filter Foam' },
    { rackNo: 'D1', partNo: 'TVS-007', nextQty: 14, location: 'ACCESSORIES', ndp: 310, mrp: 390, materialDescription: 'Mirror Assembly LH' },
    { rackNo: 'D2', partNo: 'TVS-008', nextQty: 45, location: '2W', ndp: 120, mrp: 165, materialDescription: 'Brake Lever' },
    { rackNo: 'E1', partNo: 'TVS-009', nextQty: 6, location: 'CONSUMER PRODUCTS', ndp: 1420, mrp: 1850, materialDescription: 'Battery 12V' },
    { rackNo: 'E2', partNo: 'TVS-010', nextQty: 32, location: 'ACCESSORIES', ndp: 220, mrp: 285, materialDescription: 'Indicator Front RH' },
  ];

  await Promise.all(
    tvsRacks.map((rack) =>
      TVSRack.findOneAndUpdate(
        { team: tvsTeam._id, rackNo: rack.rackNo, partNo: rack.partNo },
        {
          $set: {
            ...rack,
            cachedNDP: rack.ndp,
            cachedMRP: rack.mrp,
            cachedDescription: rack.materialDescription,
            lastMasterSync: new Date(),
            siteName: tvsTeam.siteName,
            team: tvsTeam._id,
            scannedBy: teamMember._id,
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      ),
    ),
  );

  const tataRacks = [
    { rackNo: 'T1', partNo: 'TATA-001', nextQty: 18, location: 'PARTS', remark: 'No Remark', ndp: 380, mrp: 465, materialDescription: 'Oil Filter Assembly' },
    { rackNo: 'T2', partNo: 'TATA-002', nextQty: 8, location: 'SPARES', remark: 'Without Packing/Label', ndp: 520, mrp: 650, materialDescription: 'Air Filter Element' },
    { rackNo: 'T3', partNo: 'TATA-003', nextQty: 5, location: '1-NORMAL PARTS', remark: 'Part number doubtful', ndp: 1150, mrp: 1399, materialDescription: 'Brake Pad Set' },
    { rackNo: 'T4', partNo: 'TATA-004', nextQty: 22, location: 'PARTS', remark: 'No Remark', ndp: 610, mrp: 780, materialDescription: 'Fuel Filter' },
    { rackNo: 'T5', partNo: 'TATA-005', nextQty: 16, location: 'ACCESSORIES', remark: 'No Remark', ndp: 340, mrp: 430, materialDescription: 'Wiper Blade Set' },
    { rackNo: 'T6', partNo: 'TATA-006', nextQty: 40, location: 'LOCAL ITEMS', remark: 'Without Packing/Label', ndp: 190, mrp: 250, materialDescription: 'Head Lamp Bulb' },
    { rackNo: 'T7', partNo: 'TATA-007', nextQty: 7, location: '2-EXCHANGE PARTS', remark: 'No Remark', ndp: 2450, mrp: 2990, materialDescription: 'Clutch Plate' },
    { rackNo: 'T8', partNo: 'TATA-008', nextQty: 11, location: 'SPARES', remark: 'No Remark', ndp: 560, mrp: 720, materialDescription: 'Radiator Hose' },
    { rackNo: 'T9', partNo: 'TATA-009', nextQty: 26, location: 'OILS', remark: 'No Remark', ndp: 430, mrp: 550, materialDescription: 'Gear Oil 1L' },
    { rackNo: 'T10', partNo: 'TATA-010', nextQty: 13, location: 'LOCAL PARTS', remark: 'Part number doubtful', ndp: 780, mrp: 960, materialDescription: 'Door Handle Outer' },
  ];

  await Promise.all(
    tataRacks.map((rack) =>
      TATARack.findOneAndUpdate(
        { team: tataTeam._id, rackNo: rack.rackNo, partNo: rack.partNo },
        {
          $set: {
            ...rack,
            cachedNDP: rack.ndp,
            cachedMRP: rack.mrp,
            cachedDescription: rack.materialDescription,
            lastMasterSync: new Date(),
            siteName: tataTeam.siteName,
            team: tataTeam._id,
            scannedBy: siteManager._id,
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      ),
    ),
  );

  console.log(JSON.stringify({
    admin: admin.email,
    sampleUsers: [
      teamLead.email,
      siteManager.email,
      teamMember.email,
    ],
    password: DEFAULT_PASSWORD,
    teams: [tvsTeam.siteName, tataTeam.siteName],
    racks: {
      TVS: tvsRacks.length,
      TATA: tataRacks.length,
    },
  }, null, 2));

  await mongoose.disconnect();
};

seed().catch(async (error) => {
  console.error(error);
  try {
    await mongoose.disconnect();
  } catch (disconnectError) {
    console.error(disconnectError);
  }
  process.exit(1);
});
