import { INSIGHT_ARTICLES, type InsightSlug } from "../insights-index";
import type { Locale, ProductSlug } from "../routes";

type TrialLink = {
  product: ProductSlug;
  preview: Record<Locale, string>;
  note: Record<Locale, string>;
};

// These ingredients feature in a trial example. Keep them separate from the
// article's main subjects (productSlugs), which also feed Article.about.
const trialLinks: Partial<Record<InsightSlug, readonly TrialLink[]>> = {
  "water-soluble-phospholipid-powder-beverages": [
    {
      product: "soy-oligosaccharide-small-pack",
      preview: {
        en: "How does switching from powdered to liquid soy oligosaccharides affect the water you add?",
        "zh-CN": "把粉末大豆低聚糖换成液体原料时，加水量怎么调？",
        es: "¿Cómo ajustar el agua al pasar de oligosacáridos de soja en polvo a líquidos?",
        "pt-BR":
          "Como ajustar a água ao trocar os oligossacarídeos de soja em pó pelos líquidos?",
        fr: "Comment ajuster l’apport en eau en passant des oligosaccharides de soja en poudre à la forme liquide ?",
        ar: "كيف تضبط كمية الماء عند استبدال مسحوق سكريات الصويا قليلة التعدد بالشكل السائل؟",
        ru: "Как скорректировать количество воды при переходе с порошка соевых олигосахаридов на жидкую форму?",
      },
      note: {
        en: "Keep the phospholipid dose and total water constant. When using liquid soy oligosaccharides, subtract the water they supply from the water you add separately.",
        "zh-CN":
          "保持磷脂用量和配方总水量不变。改用液体大豆低聚糖时，从原加水量中扣除液体原料带入的水分。",
        es: "Mantenga constantes la dosis de fosfolípidos y el agua total. Si usa oligosacáridos de soja líquidos, reste el agua que aportan de la que añade por separado.",
        "pt-BR":
          "Mantenha constantes a dose de fosfolipídios e a água total. Ao usar oligossacarídeos de soja líquidos, desconte a água que eles fornecem da quantidade a adicionar.",
        fr: "Gardez la même dose de phospholipides et la même quantité totale d’eau. Déduisez de l’eau à ajouter celle apportée par les oligosaccharides de soja liquides.",
        ar: "ثبّت كمية الفوسفوليبيدات وإجمالي الماء في التركيبة. عند استخدام سكريات الصويا قليلة التعدد في صورتها السائلة، اطرح ما تحتويه من ماء من الكمية التي تضيفها.",
        ru: "Сохраняйте дозировку фосфолипидов и общее количество воды. При переходе на жидкие соевые олигосахариды уменьшите количество добавляемой воды на массу воды в жидком ингредиенте.",
      },
    },
  ],
  "sunflower-lecithin-clean-label-guide": [
    {
      product: "soy-lecithin-liquid",
      preview: {
        en: "What should you keep constant when testing sunflower lecithin in place of liquid soy lecithin?",
        "zh-CN": "用葵花卵磷脂替换液体大豆卵磷脂时，怎样设置对照组？",
        es: "¿Qué lote sirve de referencia al sustituir la lecitina líquida de soja por la de girasol?",
        "pt-BR":
          "Qual lote usar como referência ao trocar a lecitina líquida de soja pela de girassol?",
        fr: "Quel lot témoin conserver pour comparer la lécithine de soja liquide à celle de tournesol ?",
        ar: "ما العينة المرجعية عند استبدال ليسيثين الصويا السائل بليسيثين دوار الشمس؟",
        ru: "Какую партию взять для контроля при замене жидкого соевого лецитина подсолнечным?",
      },
      note: {
        en: "If the current recipe uses liquid soy lecithin, keep a batch as a control. Compare dosing and mixing at the same temperature when switching to sunflower lecithin.",
        "zh-CN":
          "用葵花卵磷脂替换液体大豆卵磷脂时，保留一批原配方作对照，在相同温度下比较计量和混合表现。",
        es: "Si usa lecitina de soja líquida, conserve un lote de la fórmula original como control. Al pasar a lecitina de girasol, compare la dosificación y la mezcla a la misma temperatura.",
        "pt-BR":
          "Se usar lecitina de soja líquida, reserve um lote da fórmula original como controle. Ao testar a lecitina de girassol, compare a dosagem e a mistura à mesma temperatura.",
        fr: "Si vous utilisez de la lécithine de soja liquide, conservez un lot témoin de la recette actuelle. Comparez le dosage et le mélange à température égale lors du passage à la lécithine de tournesol.",
        ar: "عند استبدال ليسيثين الصويا السائل بليسيثين دوار الشمس، احتفظ بدفعة من التركيبة الأصلية للمقارنة. قارن ضبط الجرعة والخلط عند درجة الحرارة نفسها.",
        ru: "При замене жидкого соевого лецитина подсолнечным сохраните контрольную партию по исходной рецептуре. Сравните дозирование и смешивание при одной температуре.",
      },
    },
  ],
  "soy-lecithin-plant-based-diet-guide": [
    {
      product: "soy-oligosaccharide-small-pack",
      preview: {
        en: "How do you compare lecithins in a plant-based drink that already contains soy oligosaccharides?",
        "zh-CN": "植物基饮料中已有大豆低聚糖，怎样比较不同卵磷脂对口感的影响？",
        es: "¿Cómo comparar lecitinas en una bebida vegetal que ya contiene oligosacáridos de soja?",
        "pt-BR":
          "Como comparar lecitinas em uma bebida vegetal que já contém oligossacarídeos de soja?",
        fr: "Comment comparer des lécithines dans une boisson végétale qui contient déjà des oligosaccharides de soja ?",
        ar: "كيف تقارن أنواع الليسيثين في مشروب نباتي يحتوي على سكريات الصويا قليلة التعدد؟",
        ru: "Как сравнить разные виды лецитина в растительном напитке с соевыми олигосахаридами?",
      },
      note: {
        en: "If the plant-based drink contains soy oligosaccharides, use the same form and amount in each lecithin trial. Compare sediment and mouthfeel after the same resting time.",
        "zh-CN":
          "如果植物基饮料含大豆低聚糖，试换卵磷脂时保持低聚糖的形态和用量一致。静置相同时间后，再比较沉淀和口感。",
        es: "Si la bebida vegetal lleva oligosacáridos de soja, use la misma forma y cantidad en cada ensayo de lecitina. Compare el sedimento y la sensación en boca tras el mismo tiempo de reposo.",
        "pt-BR":
          "Se a bebida vegetal contiver oligossacarídeos de soja, use a mesma forma e quantidade em cada teste de lecitina. Compare a sedimentação e a sensação na boca após o mesmo tempo de repouso.",
        fr: "Si la boisson végétale contient des oligosaccharides de soja, gardez la même forme et la même quantité pour chaque essai de lécithine. Comparez le dépôt et la texture en bouche après un temps de repos identique.",
        ar: "إذا احتوى المشروب النباتي على سكريات الصويا قليلة التعدد، فاستخدم الشكل والكمية نفسيهما في كل تجربة لليسيثين. قارن الترسبات والقوام في الفم بعد ترك العينات للمدة نفسها.",
        ru: "Если растительный напиток содержит соевые олигосахариды, не меняйте их форму и количество при испытаниях лецитина. Сравните осадок и ощущение во рту после одинакового времени отстаивания.",
      },
    },
    {
      product: "soy-protein-isolate",
      preview: {
        en: "What should stay constant when comparing texture in meat alternatives made with soy protein isolate?",
        "zh-CN": "用分离蛋白试制植物肉时，如何比较熟制后的质构？",
        es: "¿Cómo comparar la textura de análogos cárnicos con aislado de proteína de soja tras la cocción?",
        "pt-BR":
          "Como comparar a textura de análogos de carne com proteína isolada de soja após o cozimento?",
        fr: "Comment comparer la texture après cuisson de substituts de viande à base d’isolat de soja ?",
        ar: "كيف تقارن قوام بدائل اللحوم المصنوعة من معزول بروتين الصويا بعد الطهي؟",
        ru: "Как сравнить текстуру мясных аналогов с изолятом соевого белка после приготовления?",
      },
      note: {
        en: "For a plant-based meat trial, keep the protein grade and hydration time constant. Compare texture after cooking under the same conditions.",
        "zh-CN":
          "试制植物肉时，固定分离蛋白的型号和水合时间，再比较相同熟制条件下的成品质构。",
        es: "En ensayos de análogos cárnicos vegetales, mantenga el mismo grado de proteína y tiempo de hidratación. Compare la textura tras una cocción idéntica.",
        "pt-BR":
          "Nos testes de análogos vegetais de carne, mantenha o mesmo tipo de proteína e tempo de hidratação. Compare a textura após o cozimento nas mesmas condições.",
        fr: "Pour un substitut végétal de viande, gardez la même référence de protéine et la même durée d’hydratation. Comparez la texture après cuisson dans des conditions identiques.",
        ar: "عند تجربة بدائل اللحوم النباتية، ثبّت نوع البروتين ومدة ترطيبه. قارن القوام بعد الطهي في الظروف نفسها.",
        ru: "При испытании растительных аналогов мяса используйте одну марку белка и одинаковое время гидратации. Сравните текстуру после тепловой обработки в одинаковых условиях.",
      },
    },
  ],
  "functional-phospholipids-food-formulation-guide": [
    {
      product: "soy-oligosaccharide-small-pack",
      preview: {
        en: "What should you check in the stachyose and raffinose results before comparing batches?",
        "zh-CN": "按水苏糖和棉子糖含量换算投料量前，需要核对什么？",
        es: "¿Qué revisar en los datos de estaquiosa y rafinosa antes de comparar lotes?",
        "pt-BR":
          "O que conferir nos teores de estaquiose e rafinose antes de comparar lotes?",
        fr: "Que vérifier dans les teneurs en stachyose et en raffinose avant de comparer des lots ?",
        ar: "ما الذي ينبغي مراجعته في نتائج الستاكيوز والرافينوز قبل مقارنة الدفعات؟",
        ru: "Что проверить в данных о содержании стахиозы и раффинозы перед сравнением партий?",
      },
      note: {
        en: "Before comparing samples for a functional drink, check how each batch reports stachyose and raffinose. Use the same basis to calculate the amount for each trial.",
        "zh-CN":
          "功能饮料试配前，核对各批次水苏糖和棉子糖的含量报告基准，按同一基准换算每组试样的投料量。",
        es: "Antes de comparar muestras para una bebida funcional, compruebe cómo se expresan los contenidos de estaquiosa y rafinosa de cada lote. Calcule las cantidades para cada ensayo sobre la misma base.",
        "pt-BR":
          "Antes de comparar amostras para uma bebida funcional, confira como cada lote informa os teores de estaquiose e rafinose. Calcule as quantidades para cada teste na mesma base.",
        fr: "Avant de comparer des échantillons pour une boisson fonctionnelle, vérifiez comment sont exprimées les teneurs en stachyose et en raffinose de chaque lot. Calculez les quantités à incorporer sur une même base.",
        ar: "قبل مقارنة عينات مشروب وظيفي، راجع أساس التعبير عن محتوى الستاكيوز والرافينوز في كل دفعة. احسب الكميات المضافة إلى العينات على أساس واحد.",
        ru: "Перед сравнением образцов для функционального напитка проверьте, на какой основе указано содержание стахиозы и раффинозы в каждой партии. Рассчитайте навески на одной и той же основе.",
      },
    },
    {
      product: "soy-dietary-fiber",
      preview: {
        en: "How do you compare crumb softness in bread with added soy fiber?",
        "zh-CN": "添加大豆膳食纤维的面包，如何比较面包芯的柔软度？",
        es: "¿Cómo comparar la suavidad de la miga en panes con fibra de soja?",
        "pt-BR": "Como comparar a maciez do miolo de pães com fibra de soja?",
        fr: "Comment comparer le moelleux de la mie de pains enrichis en fibres de soja ?",
        ar: "كيف تقارن طراوة لبّ الخبز المضاف إليه ألياف الصويا؟",
        ru: "Как сравнить мягкость мякиша хлеба с добавлением соевой клетчатки?",
      },
      note: {
        en: "When testing lecithin in bread, keep fiber and water amounts fixed. Compare crumb softness after the same cooling time.",
        "zh-CN":
          "在面包配方中试换卵磷脂时，保持膳食纤维和水的用量不变，冷却相同时间后比较面包芯的柔软度。",
        es: "Al ensayar lecitina en pan, mantenga constantes las cantidades de fibra y agua. Compare la suavidad de la miga tras el mismo tiempo de enfriamiento.",
        "pt-BR":
          "Ao testar lecitina em pães, mantenha as quantidades de fibra e água constantes. Compare a maciez do miolo após o mesmo tempo de resfriamento.",
        fr: "Pour tester la lécithine dans le pain, gardez les mêmes quantités de fibres et d’eau. Comparez le moelleux de la mie après un temps de refroidissement identique.",
        ar: "عند اختبار الليسيثين في الخبز، ثبّت كميتي الألياف والماء. قارن طراوة اللب بعد ترك الأرغفة لتبرد للمدة نفسها.",
        ru: "При испытаниях лецитина в хлебе не меняйте количество клетчатки и воды. Сравните мягкость мякиша после одинакового времени охлаждения.",
      },
    },
  ],
};

export const getTrialLinks = (slug: InsightSlug) => trialLinks[slug] ?? [];

export function getProductGuides(product: ProductSlug, locale: Locale) {
  return INSIGHT_ARTICLES.flatMap(article => {
    if (article.localeStatus[locale] !== "ready") return [];
    const trial = getTrialLinks(article.slug).find(
      link => link.product === product
    );
    if (!trial && !article.productSlugs.includes(product)) return [];
    const [title] = article.summaries[locale];
    return [{ slug: article.slug, title, preview: trial?.preview[locale] }];
  });
}
