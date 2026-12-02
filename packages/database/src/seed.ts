import { PrismaClient, AuthProvider, Role, DifficultyLevel, RecipeCategory, RecipeStatus } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // 1. Create Demo Users
  const creator = await prisma.user.upsert({
    where: { email: 'chef.arnold@dapur.com' },
    update: {},
    create: {
      email: 'chef.arnold@dapur.com',
      username: 'chefarnold',
      displayName: 'Chef Arnold Poernomo',
      bio: 'Sharing secret recipes & cooking hacks 🔥 | TikTok Food Creator',
      avatarUrl: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=400&auto=format&fit=crop&q=80',
      coverUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop&q=80',
      authProvider: AuthProvider.GOOGLE,
      googleId: 'google-oauth2|10928374918237',
      isEmailVerified: true,
      role: Role.CREATOR,
    },
  });

  const normalUser = await prisma.user.upsert({
    where: { email: 'budi.santoso@gmail.com' },
    update: {},
    create: {
      email: 'budi.santoso@gmail.com',
      username: 'budicooking',
      displayName: 'Budi Santoso',
      bio: 'Suka masak resep simpel anak kos 🍳',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=400&auto=format&fit=crop&q=80',
      authProvider: AuthProvider.LOCAL,
      isEmailVerified: true,
      role: Role.USER,
    },
  });

  // 2. User Follow relation
  await prisma.follow.upsert({
    where: {
      followerId_followingId: {
        followerId: normalUser.id,
        followingId: creator.id,
      },
    },
    update: {},
    create: {
      followerId: normalUser.id,
      followingId: creator.id,
    },
  });

  // 3. Create Sample Tags
  const tagViral = await prisma.tag.upsert({
    where: { name: 'resepviral' },
    update: {},
    create: { name: 'resepviral' },
  });

  const tagNasgor = await prisma.tag.upsert({
    where: { name: 'nasigoreng' },
    update: {},
    create: { name: 'nasigoreng' },
  });

  const tagSimpel = await prisma.tag.upsert({
    where: { name: 'masakmudah' },
    update: {},
    create: { name: 'masakmudah' },
  });

  // 4. Create Recipe Post (TikTok vertical video style)
  const recipe = await prisma.recipe.upsert({
    where: { slug: 'nasi-goreng-solaria-spesial-smoke' },
    update: {},
    create: {
      title: 'Rahasia Nasi Goreng Solaria Smokey Aroma Wok!',
      slug: 'nasi-goreng-solaria-spesial-smoke',
      description: 'Ini dia trik bikin nasi goreng ala resto dengan aroma smokey wok hei yang nendang banget! Wajib tonton sampai habis ya guys 🔥 #resepviral #nasigoreng #masakmudah',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      thumbnailUrl: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=800&auto=format&fit=crop&q=80',
      videoDuration: 58,
      aspectRatio: '9:16',
      prepTimeMinutes: 10,
      cookTimeMinutes: 8,
      difficulty: DifficultyLevel.EASY,
      servings: 2,
      category: RecipeCategory.MAIN_COURSE,
      status: RecipeStatus.PUBLISHED,
      authorId: creator.id,
      viewCount: 14200,
      likeCount: 3820,
      commentCount: 42,
      bookmarkCount: 890,
      shareCount: 230,

      // Foto bahan-bahannya
      ingredients: {
        create: [
          {
            name: 'Nasi Putih Dingin (Kemarin)',
            amount: 2,
            unit: 'piring',
            photoUrl: 'https://images.unsplash.com/photo-1516684732162-798a0062be99?w=500&auto=format&fit=crop&q=80',
            notes: 'Pakai nasi pera agar tidak menggumpal saat digoreng',
            orderIndex: 1,
          },
          {
            name: 'Bawang Putih Kating',
            amount: 4,
            unit: 'siung',
            photoUrl: 'https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=500&auto=format&fit=crop&q=80',
            notes: 'Geprek dan cincang halus',
            orderIndex: 2,
          },
          {
            name: 'Kecap Ikan Kualitas Bagus',
            amount: 1.5,
            unit: 'sdm',
            photoUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500&auto=format&fit=crop&q=80',
            notes: 'Kunci aroma wangi restoran',
            orderIndex: 3,
          },
          {
            name: 'Minyak Wijen & Saus Tiram',
            amount: 1,
            unit: 'sdm',
            photoUrl: 'https://images.unsplash.com/photo-1472476443507-c7a5948772fc?w=500&auto=format&fit=crop&q=80',
            notes: 'Tuang di pinggir wajan yang panas',
            orderIndex: 4,
          },
          {
            name: 'Telur Ayam Segar',
            amount: 2,
            unit: 'butir',
            photoUrl: 'https://images.unsplash.com/photo-1506976785307-8732e854ad03?w=500&auto=format&fit=crop&q=80',
            notes: 'Kocok lepas atau langsung orak-arik',
            orderIndex: 5,
          },
        ],
      },

      // Ingredient Preparation Gallery
      gallery: {
        create: [
          {
            photoUrl: 'https://images.unsplash.com/photo-1556910103-1c02745aae4d?w=800&auto=format&fit=crop&q=80',
            caption: 'Semua bahan disiapkan rapi sebelum kompor dinyalakan (Mise en place)',
            orderIndex: 1,
          },
        ],
      },

      // Step-by-step video sync
      steps: {
        create: [
          {
            stepNumber: 1,
            title: 'Panaskan Wajan Sampai Berasap Tipis',
            instruction: 'Gunakan api besar, beri sedikit minyak, tunggu sampai panas sekali untuk menghasilkan efek wok hei.',
            videoTimestamp: 5,
          },
          {
            stepNumber: 2,
            title: 'Orak-arik Telur & Tumis Bawang Putih',
            instruction: 'Masukkan telur, orak-arik cepat sampai berbuih, lalu masukkan cincangan bawang putih sampai harum kecoklatan.',
            videoTimestamp: 18,
          },
          {
            stepNumber: 3,
            title: 'Masukkan Nasi & Saus Rahasia',
            instruction: 'Masukkan nasi pera, besarkan api, siram kecap ikan dan saus tiram di pinggiran wajan panas agar terkaramelisasi.',
            videoTimestamp: 34,
          },
          {
            stepNumber: 4,
            title: 'Finishing Minyak Wijen',
            instruction: 'Aduk cepat selama 2 menit, matikan api, dan tuang minyak wijen di akhir. Sajikan selagi panas!',
            videoTimestamp: 50,
          },
        ],
      },

      // Recipe Tags
      tags: {
        create: [
          { tagId: tagViral.id },
          { tagId: tagNasgor.id },
          { tagId: tagSimpel.id },
        ],
      },
    },
  });

  // 5. Create Comments
  const comment1 = await prisma.comment.create({
    data: {
      recipeId: recipe.id,
      userId: normalUser.id,
      content: 'Wah beneran mirip rasa solaria pas aku cobain! Tips nasi dinginnya kepake banget chef 👍',
      videoTimestamp: 34,
      likeCount: 15,
    },
  });

  // Reply to comment
  await prisma.comment.create({
    data: {
      recipeId: recipe.id,
      userId: creator.id,
      parentId: comment1.id,
      content: 'Mantap Budi! Kalau mau lebih mantap tambahin irisan cabe rawit di akhir yaa 😉',
      likeCount: 8,
    },
  });

  // 6. User Likes & Bookmarks
  await prisma.postLike.upsert({
    where: {
      recipeId_userId: {
        recipeId: recipe.id,
        userId: normalUser.id,
      },
    },
    update: {},
    create: {
      recipeId: recipe.id,
      userId: normalUser.id,
    },
  });

  await prisma.bookmark.upsert({
    where: {
      recipeId_userId: {
        recipeId: recipe.id,
        userId: normalUser.id,
      },
    },
    update: {},
    create: {
      recipeId: recipe.id,
      userId: normalUser.id,
      collectionName: 'Resep Makan Malam Cepat',
    },
  });

  console.log('✅ Seeding complete successfully!');
  console.log(`👤 Creator: ${creator.displayName} (@${creator.username})`);
  console.log(`🍲 Recipe: ${recipe.title} (${recipe.slug})`);
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

