<template>
  <div class="product-detail-page min-h-screen">
    <!-- Loading State -->
    <div v-if="loading" class="container mx-auto max-w-[1280px] px-4 py-6">
      <el-skeleton animated>
        <template #template>
          <el-skeleton-item variant="text" style="width: 35%; height: 16px; margin-bottom: 16px" />
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
            <div class="lg:col-span-5 space-y-3">
              <el-skeleton-item variant="image" style="width: 100%; height: 420px; border-radius: 12px" />
              <div class="grid grid-cols-4 gap-2">
                <el-skeleton-item v-for="i in 4" :key="i" variant="image" style="width: 100%; height: 72px; border-radius: 8px" />
              </div>
            </div>
            <div class="lg:col-span-7 space-y-4">
              <el-skeleton-item variant="h1" style="width: 80%; height: 34px" />
              <el-skeleton-item variant="text" style="width: 40%; height: 20px" />
              <el-skeleton-item variant="text" style="width: 55%; height: 28px" />
              <el-skeleton-item variant="rect" style="width: 100%; height: 140px; border-radius: 12px" />
              <el-skeleton-item variant="rect" style="width: 100%; height: 220px; border-radius: 12px" />
            </div>
          </div>
        </template>
      </el-skeleton>
    </div>

    <!-- Product Not Found -->
    <div v-else-if="!product" class="container mx-auto px-4 py-12 text-center">
      <div class="max-w-md mx-auto">
        <div class="text-6xl mb-4">🔍</div>
        <h2 class="text-2xl font-bold text-gray-700 mb-2">
          {{ $t("page.product.text.noProduct") }}
        </h2>
        <p class="text-gray-500 mb-6">
          {{ $t("page.product.text.sorryProduct") }}
        </p>
        <button
          @click="goBack"
          class="bg-orange-500 hover:bg-orange-600 text-white px-6 py-3 rounded-lg transition-colors min-h-[44px]"
        >
          {{ $t("page.product.text.back") }}
        </button>
      </div>
    </div>

    <template v-else>
      <Breadcrumbs :items="detailProductBreadcrumb" class="mt-4" />

      <section class="py-0 lg:py-4">
        <div class="container mx-auto max-w-[1280px] px-0">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-1 lg:gap-8">
            <div
              class="lg:col-span-5 lg:sticky lg:top-[var(--header-height,150px)] self-start"
              style="
                max-height: calc(100dvh - var(--header-height, 6rem));
                --header-height: 150px;
              "
            >
              <ProductGallery :product="product" />
            </div>

            <div
              class="lg:col-span-7 lg:sticky lg:top-[var(--header-height,150px)]"
              style="--header-height: 150px"
            >
              <ProductInfo
                :product="product"
                :breadcrumb-items="breadcrumbItems"
              />

              <ProductTabs :product="product" class="mt-2" />
            </div>
          </div>
          <div
            v-if="product.related_product && product.related_product.length > 0"
            class="mt-4 lg:mt-12"
          >
            <ProductRelatedProducts
              :products="product.related_product"
              :current-product-id="product.id"
            />
          </div>

          <div
            v-if="product.artikel && product.artikel.length > 0"
            class="mt-4 lg:mt-12"
          >
            <ProductRelatedArticles
              :articles="product.artikel"
              :product-title="product.tittle"
            />
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup lang="ts">
const { imgSrc, imgAttrs } = useImageUrl();

import { ref, computed, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import type { Product } from "~/types/product";
import { useHeaderHeight } from "~/composables/useHeaderHeight";
import { articlePreview } from "~/utils/articlePreview";
import { useImageUrl } from "~/composables/useImageUrl";
import { remoteImageUrl } from "~/utils/imageUrl";

const { headerHeight, updateHeaderHeight } = useHeaderHeight();

const loading = ref(true);
const error = ref<string | null>(null);
const route = useRoute();
const router = useRouter();
const { t: $t, locale } = useI18n();
const goBack = () => router.back();
const id = route.params.id as string;
const name = route.params.tittle as string;
console.log(id);
console.log(name);

// Breadcrumb dengan data dinamis
const detailProductBreadcrumb = computed(() => {
  const items: { text: string; to: string }[] = [
    { text: $t("breadcrumb.home"), to: "https://fe-migration.trumecs.com" },
  ];

  if (!product.value?.categori) return items;

  // Build category chain
  const buildCategoryChain = (category: any) => {
    const chain: { text: string; to: string }[] = [];
    let current = category;
    const parents: any[] = [];

    // Collect all parents
    while (current) {
      parents.unshift(current);
      current = current.parent_categori;
    }

    // Build breadcrumb items
    parents.forEach((parent, index) => {
      const url = parents
        .slice(0, index + 1)
        .map((p: any) => p.url)
        .join("/");
      chain.push({
        text: parent.name,
        to: `https://fe-migration.trumecs.com/c/${url}`,
      });
    });

    return chain;
  };

  // Add category chain
  const categoryChain = buildCategoryChain(product.value.categori);
  items.push(...categoryChain);

  // Add brand if not "other"
  if (product.value.brand && product.value.brand.toLowerCase() !== "other") {
    const lastCategory = items[items.length - 1];
    if (lastCategory) {
      items.push({
        text: product.value.brand,
        to: `${lastCategory.to}/${product.value.brand}`,
      });
    }
  }

  // ===== TAMBAHKAN NAMA PRODUCT DI AKHIR =====
  // Product name (tidak bisa diklik - current page)
  items.push({
    text: product.value.tittle || "Product",
    to: "", // Kosongkan karena ini halaman saat ini
  });

  return items;
});

const breadcrumbItems = computed(() => {
  const items: { name: string; url: string | null }[] = [];

  if (!product.value?.categori) return items;

  let current = product.value.categori;
  const parents: any[] = [];

  while (current) {
    parents.unshift(current);
    current = current.parent_categori;
  }

  parents.forEach((parent) => {
    items.push({
      name: parent.name,
      url: `/search?cat=${parent.id}`,
    });
  });

  return items;
});

// Fetch product data
const fetchDetailProduct = async () => {
  loading.value = true;
  try {
    const response = await useFetchApi<BaseResponse<Product>>(
      `product-es/${id}`,
      `product-${id}`,
      "get",
      null
    );

    if (response.status === "success") {
      const apiData = response.data!.payload;
      product.value = apiData;
      // Pratinjau beberapa kata awal untuk card "Artikel Terkait".
      await enrichArtikelPreviews(apiData);
    }
  } catch (error) {
    console.error("Error fetching product:", error);
    ElMessage.error($t("page.product.text.loadError"));
    product.value = null;
  } finally {
    loading.value = false;
  }
};

const product = ref<Product | null>(null);

/**
 * Endpoint produk sering mengirim `artikel` tanpa teks apa pun (cuma
 * id/url/title/img/view). Kalau begitu pratinjaunya kosong, jadi ambil
 * detail artikelnya per slug supaya card tetap menampilkan beberapa kata
 * awal seperti di halaman artikel — bukan kalimat "lihat selengkapnya".
 * Tidak ada request tambahan kalau datanya sudah membawa teks.
 */
const enrichArtikelPreviews = async (target: Product | null) => {
  const list = target?.artikel;
  if (!Array.isArray(list) || list.length === 0) return;

  const missing = list.filter((a) => !articlePreview(a));
  if (missing.length === 0) return;

  const suffix =
    String(locale.value || "id").toLowerCase() === "en"
      ? "_en"
      : String(locale.value || "id").toLowerCase() === "zh"
        ? "_ch"
        : "";

  await Promise.all(
    missing.map(async (item) => {
      if (!item?.url) return;
      try {
        const response = await useFetchApi<any>(
          `article-read-es/${item.url}`,
          `article-read-${item.url}`,
          "get",
          null
        );
        const data = response.data?.payload;
        if (!data) return;

        item.discription_seo =
          data[`discription_seo${suffix}`] || data.discription_seo || "";
        item.value = data[`value${suffix}`] || data.value || "";
        item.seo_key = data[`seo_key${suffix}`] || data.seo_key || "";
      } catch {
        // Preview kosong tidak boleh menggagalkan halaman produk.
      }
    })
  );
};

const generateProductSchema = (productData: Product | null) => {
  if (!productData) return null;

  const p = productData;
  const baseUrl = "https://fe-migration.trumecs.com";
  const productUrl = `${baseUrl}/product/${p.id}`;

  // Price - PASTIKAN MENGGUNAKAN NILAI YANG BENAR
  const price =
    Number(p.price_promo) > 0 ? Number(p.price_promo) : Number(p.price);
  const originalPrice = Number(p.price);

  // Images - PASTIKAN URL LENGKAP
  const images = [];
  if (p.img) {
    images.push(remoteImageUrl("product", p.img));
  }
  if (p.gallery_img && Array.isArray(p.gallery_img)) {
    p.gallery_img.forEach((item) => {
      if (item.img) {
        images.push(remoteImageUrl("galery", item.img));
      }
    });
  }

  // Brand
  const brand =
    p.brand && p.brand.toLowerCase() !== "other" ? p.brand : "Trumecs";

  // Availability
  const availability =
    p.stock > 0
      ? "https://schema.org/InStock"
      : "https://schema.org/OutOfStock";

  // Condition - CEK PHYSICNUMBER
  const condition =
    p.physicnumber &&
    (p.physicnumber.includes("S/N") || p.physicnumber.includes("ET-"))
      ? "https://schema.org/UsedCondition"
      : "https://schema.org/NewCondition";

  // SCHEMA PRODUCT YANG LENGKAP
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.tittle,
    description:
      p.description || `${p.tittle} - Produk berkualitas dari Trumecs`,
    sku: p.partnumber || p.partnumber_trumecs || undefined,
    mpn: p.partnumber || undefined,
    brand: {
      "@type": "Brand",
      name: brand,
    },
    category: p.categori?.name || "Produk",
    image: images.length > 0 ? images : undefined,
    offers: {
      "@type": "Offer",
      price: price.toString(),
      priceCurrency: "IDR",
      priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
      availability: availability,
      url: productUrl,
      itemCondition: condition,
      seller: {
        "@type": "Organization",
        name: "Trumecs",
      },
    },
    additionalProperty: [
      {
        "@type": "PropertyValue",
        name: "Stock",
        value: p.stock.toString(),
      },
      {
        "@type": "PropertyValue",
        name: "Unit",
        value: p.unit || "Unit",
      },
      {
        "@type": "PropertyValue",
        name: "Weight",
        value: p.weight ? `${p.weight} kg` : undefined,
      },
    ].filter((prop) => prop.value !== undefined),
  };
};

// ============ BREADCRUMB SCHEMA ============
const generateBreadcrumbSchema = (productData: Product | null) => {
  if (!productData) return null;

  const baseUrl = "https://fe-migration.trumecs.com";
  const items = [{ name: "Home", url: "/" }];

  // Add category chain
  if (productData.categori) {
    const parents = [];
    let current = productData.categori;

    while (current) {
      parents.unshift(current);
      current = current.parent_categori;
    }

    parents.forEach((parent) => {
      items.push({
        name: parent.name,
        url: `/c/${parent.url}`,
      });
    });
  }

  // Add brand
  if (productData.brand && productData.brand.toLowerCase() !== "other") {
    items.push({
      name: productData.brand,
      url: `/brand/${productData.brand}`,
    });
  }

  // Add product - PASTIKAN PRODUCT ADA DI AKHIR
  items.push({
    name: productData.tittle,
    url: `/product/${productData.id}`,
  });

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${baseUrl}${item.url}`,
    })),
  };
};

const productSchema = computed(() => {
  const schema = generateProductSchema(product.value);
  console.log("Generated Product Schema:", schema); // Debug
  return schema;
});

const breadcrumbSchema = computed(() =>
  generateBreadcrumbSchema(product.value)
);

const productSchemaRef = ref<any>(null);
const breadcrumbSchemaRef = ref<any>(null);

// Watch product changes
watch(
  product,
  (newProduct) => {
    if (newProduct) {
      productSchemaRef.value = generateProductSchema(newProduct);
      breadcrumbSchemaRef.value = generateBreadcrumbSchema(newProduct);
    }
  },
  { immediate: true }
);

// Gunakan useHead dengan ref
useHead({
  title: computed(() => product.value?.tittle || "Product"),
  titleTemplate: "%s | Trumecs.com",

  meta: computed(() => [
    {
      name: "description",
      content: product.value?.description || $t("page.product.text.metaDesc"),
    },
    {
      name: "keywords",
      content: `${product.value?.tittle}, ${product.value?.brand}, Trumecs`,
    },
    { name: "robots", content: "index, follow" },
  ]),

  script: computed(() => {
    const scripts = [];

    // Product Schema - PASTIKAN TIDAK NULL
    if (productSchemaRef.value) {
      scripts.push({
        type: "application/ld+json",
        children: JSON.stringify(productSchemaRef.value),
        key: "product-schema",
        "data-hid": "product-schema",
        "data-test": "product-schema", // Untuk debugging
      });
    }

    // Breadcrumb Schema
    if (breadcrumbSchemaRef.value) {
      scripts.push({
        type: "application/ld+json",
        children: JSON.stringify(breadcrumbSchemaRef.value),
        key: "breadcrumb-schema",
        "data-hid": "breadcrumb-schema",
      });
    }

    // Organization Schema
    scripts.push({
      type: "application/ld+json",
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Organization",
        name: "Trumecs",
        url: "https://trumecs.com",
        logo: "https://trumecs.com/logo.png",
        contactPoint: {
          "@type": "ContactPoint",
          telephone: "+62-851-7691-2338",
          contactType: "sales",
          availableLanguage: ["Indonesian", "English"],
        },
      }),
      key: "organization-schema",
      "data-hid": "organization-schema",
    });

    return scripts;
  }),

  link: computed(() => [
    {
      rel: "canonical",
      href: product.value
        ? `https://fe-migration.trumecs.com/product/${product.value.id}`
        : undefined,
    },
  ]),
});

useSeoMeta({
  title: computed(() => product.value?.tittle),
  ogTitle: computed(() => product.value?.tittle),
  description: computed(() => product.value?.description),
  ogDescription: computed(() => product.value?.description),
  ogImage: computed(() =>
    product.value?.img
      ? remoteImageUrl("product", product.value.img)
      : undefined
  ),
  ogUrl: computed(() =>
    product.value
      ? `https://www.trumecs.com/product/${product.value.id}`
      : undefined
  ),
  ogType: "product",
  ogSiteName: "Trumecs.com",
  twitterCard: "summary_large_image",
});

// ============ LIFE CYCLE ============

onMounted(async () => {
  updateHeaderHeight();
  await fetchDetailProduct();

  // Debug di console
  if (process.client) {
    console.log("Product Data:", product.value);
    console.log("Product Schema:", productSchemaRef.value);
    console.log("Breadcrumb Schema:", breadcrumbSchemaRef.value);
  }
});
</script>
