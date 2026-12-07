import type { Locale, ProductSlug } from "./routes";
import { approvedTranslations, type TranslationStatus } from "./translation-status";

type Summary = readonly [title: string, description: string, ...keywords: string[]];
type ArticleEntry<Slug extends string = string> = {
  slug: Slug;
  ctaType: "application" | "procurement";
  productSlugs: readonly ProductSlug[];
  relatedSlugs: readonly Slug[];
  summaries: Record<Locale, Summary>;
};

// Read by routing, SEO and the article directory. Keep article bodies and references
// in the detail-page module so visiting another page does not download them.
const entries = [
  {
    slug: "phosphatidylcholine-health-supplement-guide",
    ctaType: "procurement",
    productSlugs: ["phosphatidylcholine"],
    relatedSlugs: [
      "phosphatidylserine-brain-health-guide",
      "water-soluble-phospholipid-powder-beverages",
      "functional-phospholipids-food-formulation-guide",
    ],
    summaries: {
      en: ["Buying phosphatidylcholine for supplement formulations", "Compare phosphatidylcholine grades by assay, carrier and physical form. Find out what to ask for before comparing quotes or testing a sample in a capsule fill.", "Phosphatidylcholine", "Assay"],
      "zh-CN": ["补充剂用磷脂酰胆碱的选型与询价", "比较磷脂酰胆碱原料时，先看含量的检测基准、载体和物料形态。了解怎样核对批次报告、换算单位成本，再用实际胶囊填充物检验样品。文中演示怎样用原样含量折算每千克 PC 的成本，并说明样品批号、混合温度和静置观察该如何记录。", "磷脂酰胆碱", "含量检测"],
      es: ["Cómo comprar fosfatidilcolina para complementos alimenticios", "Compare el contenido de fosfatidilcolina, el soporte y la forma física. Compruebe la base del análisis antes de cotejar precios o ensayar el relleno de una cápsula.", "Fosfatidilcolina", "Contenido declarado"],
      "pt-BR": ["Como comprar fosfatidilcolina para suplementos", "Compare o teor de fosfatidilcolina, o veículo e a forma física. Confira a base do ensaio antes de comparar preços ou testar a amostra no recheio de uma cápsula.", "Fosfatidilcolina", "Teor"],
      fr: ["Acheter de la phosphatidylcholine pour un complément alimentaire", "Comparez la teneur en phosphatidylcholine, le support et la forme physique. Vérifiez la base du dosage avant de comparer les devis ou de tester un mélange pour capsules.", "Phosphatidylcholine", "Dosage"],
      ar: ["شراء الفوسفاتيديل كولين لتركيبات المكملات الغذائية", "قارن بين المواد المعروضة بحسب محتوى الفوسفاتيديل كولين والمادة الحاملة والشكل الفيزيائي. راجع أساس التحليل قبل مقارنة الأسعار أو تجربة حشوة الكبسولة.", "فوسفاتيديل كولين", "تحليل المحتوى"],
      ru: ["Как выбрать фосфатидилхолин для добавок", "Сравните содержание фосфатидилхолина, носитель и форму сырья. Проверьте базу пересчёта до сравнения цен и испытайте образец в смеси для наполнения капсул.", "Фосфатидилхолин", "Массовая доля"],
    },
  },
  {
    slug: "phosphatidylserine-brain-health-guide",
    ctaType: "procurement",
    productSlugs: ["phosphatidylserine"],
    relatedSlugs: [
      "water-soluble-phospholipid-powder-beverages",
      "high-purity-lecithin-granules-guide",
      "phosphatidylcholine-health-supplement-guide",
    ],
    summaries: {
      en: ["Selecting phosphatidylserine for a cognitive nutrition project", "Define the reporting basis for phosphatidylserine, check the carrier and plan how to sample a pilot blend before you select a grade or compare supplier quotes.", "Phosphatidylserine", "Dry blending"],
      "zh-CN": ["认知营养研究中的磷脂酰丝氨酸与原料选型", "采购磷脂酰丝氨酸前，先核对原料来源、载体及含量报告基准；再用目标预混料试拌，比较不同位置样品的检测结果，判断是否适合放大验证。试样时分别保留出料初期和末期的样品，并把粒度、投料顺序与单项 PS 检测方法写入记录。", "磷脂酰丝氨酸", "干混"],
      es: ["Fosfatidilserina en proyectos de nutrición y cognición", "Defina cómo se expresa el contenido de fosfatidilserina, revise el soporte y prepare un muestreo de la mezcla piloto antes de elegir la materia prima.", "Fosfatidilserina", "Mezcla seca"],
      "pt-BR": ["Fosfatidilserina em projetos de nutrição e cognição", "Defina a base do teor de fosfatidilserina, confira o veículo e planeje a amostragem da mistura piloto antes de escolher a matéria-prima ou comparar propostas.", "Fosfatidilserina", "Mistura seca"],
      fr: ["Choisir la phosphatidylsérine pour un projet sur la nutrition et la cognition", "Précisez la base d’expression de la teneur en phosphatidylsérine, vérifiez le support et prévoyez le prélèvement d’échantillons dans le mélange pilote.", "Phosphatidylsérine", "Mélange à sec"],
      ar: ["قراءة دراسات الفوسفاتيديل سيرين والإدراك واختيار المادة الخام", "اتفق على أساس التعبير عن محتوى الفوسفاتيديل سيرين، وراجع المادة الحاملة وخطة أخذ العينات من الخلطة التجريبية قبل اختيار الصنف أو مقارنة العروض.", "فوسفاتيديل سيرين", "خلط جاف"],
      ru: ["Фосфатидилсерин в проектах по питанию и когнитивным функциям", "Уточните базу расчёта содержания фосфатидилсерина, состав носителя и порядок отбора проб из опытной смеси до выбора сырья и сравнения предложений.", "Фосфатидилсерин", "Сухая смесь"],
    },
  },
  {
    slug: "water-soluble-phospholipid-powder-beverages",
    ctaType: "application",
    productSlugs: ["modified-soy-lecithin"],
    relatedSlugs: [
      "high-purity-lecithin-granules-guide",
      "sunflower-lecithin-clean-label-guide",
      "phosphatidylserine-brain-health-guide",
    ],
    summaries: {
      en: ["Testing dispersible phospholipid powder in beverages", "Evaluate a phospholipid powder in your beverage base. Compare addition order, wetting, foam and sediment under the mixing and storage conditions used for the drink.", "Beverages", "Dispersion"],
      "zh-CN": ["饮料用磷脂粉如何验证分散效果", "用目标饮料的水质、酸度和混合条件测试磷脂粉，比较投料顺序、润湿结团、泡沫与静置沉淀，并记录便于放大的操作条件。区分透明饮料的浊度要求与蛋白饮料的分散表现，用同一基底比较直接加粉和预分散，再按实际包装复测。", "饮料", "分散性"],
      es: ["Cómo ensayar un fosfolípido en polvo en una bebida", "Evalúe el polvo en la base real de la bebida. Compare el orden de adición, la humectación, la espuma y el sedimento con las condiciones previstas de mezcla y reposo.", "Bebidas", "Dispersión"],
      "pt-BR": ["Como testar a dispersão de fosfolipídios em bebidas", "Teste o pó na base real da bebida. Compare a ordem de adição, a molhabilidade, a espuma e o sedimento nas condições de mistura e de repouso previstas.", "Bebidas", "Dispersão"],
      fr: ["Tester la dispersion d’une poudre de phospholipides en boisson", "Essayez la poudre dans la base de boisson prévue. Comparez l’ordre d’incorporation, le mouillage, la mousse et le dépôt dans les conditions réelles de mélange.", "Boissons", "Dispersion"],
      ar: ["اختبار تشتت مسحوق الفوسفوليبيدات في المشروبات", "اختبر المسحوق في قاعدة المشروب الفعلية. قارن ترتيب الإضافة وسرعة الابتلال والرغوة والرواسب تحت ظروف الخلط والتخزين المقررة للمنتج.", "مشروبات", "تشتت"],
      ru: ["Как испытать диспергируемый фосфолипидный порошок в напитке", "Испытайте порошок в основе напитка. Сравните порядок внесения, смачивание, пену и осадок при запланированных условиях перемешивания и хранения.", "Напитки", "Диспергирование"],
    },
  },
  {
    slug: "high-purity-lecithin-granules-guide",
    ctaType: "application",
    productSlugs: ["soy-lecithin-liquid", "soy-lecithin-powder", "soy-lecithin-granules"],
    relatedSlugs: [
      "soy-lecithin-sports-nutrition-guide",
      "soy-lecithin-plant-based-diet-guide",
      "functional-phospholipids-food-formulation-guide",
    ],
    summaries: {
      en: ["Comparing granular, powdered and liquid soy lecithin for aquafeed", "Match soy lecithin to the species, life stage and pellet process. Compare a liquid and a powder on the same basis and plan a controlled feed-mill trial.", "Aquafeed", "Pellets"],
      "zh-CN": ["水产饲料中颗粒、粉末和液体大豆卵磷脂如何选型", "按养殖品种、生长阶段与制粒工艺提出大豆卵磷脂采购要求，在相同磷脂含量基准下比较液体和粉末，并通过对照试验观察油脂分布和颗粒入水表现。文中列出留样和记录方法，方便将试验所用原料的批次、投料位置及颗粒表现一并交给生产人员复验。", "水产饲料", "制粒"],
      es: ["Comparar lecitina de soja granulada, en polvo y líquida en acuicultura", "Relacione la lecitina con la especie, la etapa de crecimiento y el proceso de granulación. Prepare una prueba de fábrica que permita comparar ambos formatos.", "Acuicultura", "Piensos"],
      "pt-BR": ["Comparar lecitina de soja granulada, em pó e líquida na aquicultura", "Considere a espécie, a fase de criação e o processo de peletização. Compare a lecitina líquida com a em pó na mesma base e planeje um ensaio na fábrica de ração.", "Aquicultura", "Ração"],
      fr: ["Comparer les lécithines de soja en granulés, en poudre ou liquides en aquaculture", "Tenez compte de l’espèce, du stade de développement et du procédé de granulation. Comparez les formes liquide et en poudre sur une même base avant l’essai en usine.", "Aquaculture", "Granulés"],
      ar: ["مقارنة ليسيثين الصويا المحبّب والمسحوق والسائل لأعلاف الأحياء المائية", "اربط اختيار الليسيثين بالنوع المستزرع ومرحلة النمو وطريقة تصنيع الحبيبات. قارن الشكلين على أساس واحد وخطط لتجربة مضبوطة في مصنع الأعلاف.", "استزراع مائي", "أعلاف"],
      ru: ["Гранулированный, порошковый и жидкий соевый лецитин для аквакультуры", "Учитывайте вид, стадию роста и способ гранулирования. Сопоставьте две формы лецитина на одной основе и спланируйте сравнительное испытание на кормовом заводе.", "Аквакультура", "Гранулы"],
    },
  },
  {
    slug: "sunflower-lecithin-clean-label-guide",
    ctaType: "procurement",
    productSlugs: ["sunflower-lecithin"],
    relatedSlugs: [
      "soy-lecithin-sports-nutrition-guide",
      "phospholipid-supplements-children-guide",
      "high-purity-lecithin-granules-guide",
    ],
    summaries: {
      en: ["Buying sunflower lecithin for a specific label brief", "Turn a label brief into questions about botanical source, carriers and site-specific allergen controls. Compare grades in the recipe before changing the label artwork.", "Sunflower lecithin", "Labelling"],
      "zh-CN": ["面向标签要求采购葵花卵磷脂", "将成品标签要求转为可核对的采购条件，包括葵花来源、载体、共线情况与对应工厂的文件。用原配方做替换试验后，再确定采购规格与标签文稿。采购清单区分植物来源与生产线信息，帮助研发和标签团队针对同一型号核对文件，记录试样结果。", "葵花卵磷脂", "标签"],
      es: ["Comprar lecitina de girasol para un etiquetado concreto", "Traduzca los requisitos de la etiqueta en preguntas sobre el origen, los soportes y el control de alérgenos en la planta. Compare muestras en la receta prevista.", "Lecitina de girasol", "Etiquetado"],
      "pt-BR": ["Comprar lecitina de girassol conforme os requisitos do rótulo", "Transforme a proposta de rótulo em perguntas sobre origem, veículos e controle de alergênicos na fábrica. Compare amostras na receita antes de aprovar a arte.", "Lecitina de girassol", "Rotulagem"],
      fr: ["Acheter une lécithine de tournesol selon le cahier des charges de l’étiquette", "Précisez l’origine botanique, les supports et la maîtrise des allergènes sur le site de production. Comparez les échantillons en recette avant de valider l’étiquette.", "Lécithine de tournesol", "Étiquetage"],
      ar: ["شراء ليسيثين دوار الشمس وفق متطلبات بطاقة البيان", "حوّل متطلبات الملصق إلى أسئلة عن المصدر النباتي والمواد الحاملة وضبط مسببات الحساسية في المصنع. قارن العينات في الوصفة قبل اعتماد نص البطاقة.", "ليسيثين دوار الشمس", "بطاقة البيان"],
      ru: ["Как подобрать подсолнечный лецитин под требования к маркировке", "Запросите сведения о растительном источнике, носителях и контроле аллергенов на площадке. Сравните образцы в рецептуре до утверждения макета этикетки.", "Подсолнечный лецитин", "Маркировка"],
    },
  },
  {
    slug: "soy-lecithin-sports-nutrition-guide",
    ctaType: "application",
    productSlugs: ["soy-lecithin-powder", "soy-lecithin-granules"],
    relatedSlugs: [
      "phospholipid-supplements-children-guide",
      "pc-ps-middle-aged-elderly-health-guide",
      "sunflower-lecithin-clean-label-guide",
    ],
    summaries: {
      en: ["Testing soy lecithin in sports drink powders", "Compare powder and granules in the same protein drink. Record wetting, dry lumps, foam and residue in a shaker using the preparation directions on the pack.", "Sports nutrition", "Powder mixes"],
      "zh-CN": ["运动营养粉中大豆卵磷脂的冲调试验", "在相同蛋白饮料配方中比较粉末和颗粒，按包装上的冲调方式使用摇摇杯，观察润湿、干粉团、泡沫和杯底残留，形成可复用的样品记录。固定水量、温度与操作时间，留存样品批号和观察时点，再用拟上市包装的冲调说明复测候选原料。", "运动营养", "冲调粉"],
      es: ["Ensayar lecitina de soja en preparados deportivos en polvo", "Compare polvo y gránulos en una misma bebida proteica. Siga la preparación indicada en el envase para observar grumos, espuma y residuos en el vaso mezclador.", "Nutrición deportiva", "Mezclas en polvo"],
      "pt-BR": ["Testar lecitina de soja em bebidas esportivas em pó", "Compare pó e grânulos na mesma bebida proteica. Siga o preparo indicado na embalagem e registre a molhabilidade, os grumos, a espuma e o resíduo na coqueteleira.", "Nutrição esportiva", "Misturas em pó"],
      fr: ["Tester la lécithine de soja dans les poudres pour sportifs", "Comparez poudre et granulés dans la même boisson protéinée. Suivez le mode d’emploi de l’emballage et observez le mouillage, les grumeaux, la mousse et les dépôts.", "Nutrition sportive", "Poudres"],
      ar: ["اختبار ليسيثين الصويا في مساحيق مشروبات التغذية الرياضية", "قارن المسحوق والحبيبات في مشروب البروتين نفسه. اتبع طريقة التحضير على العبوة وسجّل الابتلال والكتل الجافة والرغوة وما يتبقى في كوب الخلط.", "تغذية رياضية", "خلطات مسحوقة"],
      ru: ["Испытание соевого лецитина в порошках для спортивных напитков", "Сравните порошок и гранулы в одном белковом напитке. Приготовьте его по инструкции на упаковке, оцените смачивание, комки, пену и остаток на дне шейкера.", "Спортивное питание", "Сухие смеси"],
    },
  },
  {
    slug: "phospholipid-supplements-children-guide",
    ctaType: "procurement",
    productSlugs: ["phosphatidylcholine", "phosphatidylserine", "sunflower-lecithin"],
    relatedSlugs: [
      "pc-ps-middle-aged-elderly-health-guide",
      "soy-lecithin-plant-based-diet-guide",
      "soy-lecithin-sports-nutrition-guide",
    ],
    summaries: {
      en: ["A purchasing brief for phospholipids in children’s products", "Prepare an ingredient brief with the intended age band, product category, market, source and carrier. Identify which documents your formulation and quality teams need.", "Children’s products", "Ingredient brief"],
      "zh-CN": ["儿童产品用磷脂的原料采购资料", "在询价前写清拟用年龄段、成品类别、销售市场和原料组成。区分供应商能提供的批次信息与需要成品团队独立核实的适用范围。整理询价资料时，分别列出原料来源、载体、检测方法和待审核的标签表述，便于对照文献的研究对象。", "儿童产品", "采购资料"],
      es: ["Ficha de compra de fosfolípidos para productos infantiles", "Indique el grupo de edad, la categoría, el mercado, el origen y el soporte del ingrediente. Prepare la documentación que revisarán formulación y calidad.", "Productos infantiles", "Ficha de compra"],
      "pt-BR": ["Ficha de compra de fosfolipídios para produtos infantis", "Informe a faixa etária, a categoria, o mercado, a origem e o veículo do ingrediente. Separe os documentos necessários para as equipes de formulação e qualidade.", "Produtos infantis", "Ficha de compra"],
      fr: ["Préparer l’achat de phospholipides pour un produit destiné aux enfants", "Indiquez la tranche d’âge, la catégorie de produit, le marché, l’origine et le support. Identifiez les pièces dont les équipes formulation et qualité auront besoin.", "Produits pour enfants", "Cahier des charges"],
      ar: ["ملف شراء الفوسفوليبيدات للمنتجات المخصصة للأطفال", "حدّد الفئة العمرية ونوع المنتج وسوق البيع ومصدر المادة وحاملها. جهّز قائمة الوثائق التي يحتاجها فريقا التركيب والجودة لتقييم الخام.", "منتجات الأطفال", "ملف الشراء"],
      ru: ["Закупочная спецификация на фосфолипиды для детской продукции", "Укажите возрастную группу, категорию продукта, рынок сбыта, источник и носитель. Составьте список документов для технолога и службы качества.", "Детская продукция", "Закупка"],
    },
  },
  {
    slug: "pc-ps-middle-aged-elderly-health-guide",
    ctaType: "procurement",
    productSlugs: ["phosphatidylcholine", "phosphatidylserine"],
    relatedSlugs: [
      "soy-lecithin-plant-based-diet-guide",
      "functional-phospholipids-food-formulation-guide",
      "phospholipid-supplements-children-guide",
    ],
    summaries: {
      en: ["Comparing PC and PS for formulations for adults and older adults", "Specify phosphatidylcholine and phosphatidylserine separately. Compare a premix with individual ingredients by assay, portion mass, carrier load and batch records.", "Adult nutrition", "Premixes"],
      "zh-CN": ["成人与中老年营养配方中 PC、PS 的采购比较", "将磷脂酰胆碱与磷脂酰丝氨酸分列为两个检测项目，按每份产品核算两者的含量、原料占重和载体，比较预混料与分别采购的方案。通过实际批量和可用填充空间检查质量平衡，并把留样、投料情况及两项检测结果放进同一份试验记录。", "成人营养", "预混料"],
      es: ["Comparar PC y PS para fórmulas de nutrición de adultos", "Especifique por separado fosfatidilcolina y fosfatidilserina. Compare premezclas e ingredientes individuales por contenido, masa por porción y cantidad de soporte.", "Nutrición de adultos", "Premezclas"],
      "pt-BR": ["Comparar PC e PS em fórmulas de nutrição para adultos", "Especifique fosfatidilcolina e fosfatidilserina separadamente. Compare pré-mistura e ingredientes avulsos pelo teor, pela massa por porção e pela carga de veículos.", "Nutrição para adultos", "Pré-misturas"],
      fr: ["Comparer PC et PS pour les formules de nutrition adulte", "Spécifiez séparément la phosphatidylcholine et la phosphatidylsérine. Comparez prémélange et ingrédients individuels selon la teneur, la masse par portion et les supports.", "Nutrition adulte", "Prémélanges"],
      ar: ["مقارنة الفوسفاتيديل كولين والفوسفاتيديل سيرين في تركيبات تغذية البالغين", "اطلب تحليلاً منفصلاً لكل من الفوسفاتيديل كولين والفوسفاتيديل سيرين. قارن الخلطة الجاهزة بالمكونين المنفردين حسب المحتوى وكتلة الحصة وكمية الحامل.", "تغذية البالغين", "خلطات مسبقة"],
      ru: ["Сравнение фосфатидилхолина и фосфатидилсерина для питания взрослых", "Задайте отдельные показатели содержания ФХ и ФС. Сравните премикс с отдельными ингредиентами по массе порции, количеству носителя и данным анализа.", "Питание взрослых", "Премиксы"],
    },
  },
  {
    slug: "soy-lecithin-plant-based-diet-guide",
    ctaType: "procurement",
    productSlugs: ["soy-lecithin-granules", "soy-lecithin-powder"],
    relatedSlugs: [
      "functional-phospholipids-food-formulation-guide",
      "phosphatidylcholine-health-supplement-guide",
      "pc-ps-middle-aged-elderly-health-guide",
    ],
    summaries: {
      en: ["Selecting soy lecithin for plant-based recipes", "Check the source and composition of each grade, then compare samples in a plant-based drink or sauce. Record oil separation, texture and taste against your current recipe.", "Plant-based foods", "Soy lecithin"],
      "zh-CN": ["植物基饮料与酱料的大豆卵磷脂选型", "先核对候选大豆卵磷脂及其载体的来源，再在现有植物基饮料或酱料中比较样品。固定配料和工艺，观察分油、口感与风味后确定原料形态。按饮料或酱料分别列出需要固定的油相、混合顺序和观察时点，让不同批次的试样结果可以对照复核。", "植物基食品", "大豆卵磷脂"],
      es: ["Elegir lecitina de soja para recetas vegetales", "Revise el origen y la composición de cada opción y compare las muestras en una bebida o salsa vegetal. Observe la separación de aceite, la textura y el sabor.", "Alimentos vegetales", "Lecitina de soja"],
      "pt-BR": ["Escolher lecitina de soja para receitas de base vegetal", "Confira a origem e a composição de cada opção e compare as amostras em uma bebida ou molho vegetal. Registre a separação de óleo, a textura e o sabor.", "Alimentos vegetais", "Lecitina de soja"],
      fr: ["Choisir une lécithine de soja pour une recette végétale", "Vérifiez l’origine et la composition des références, puis essayez-les dans une boisson ou une sauce végétale. Comparez le déphasage, la texture et le goût.", "Aliments végétaux", "Lécithine de soja"],
      ar: ["اختيار ليسيثين الصويا للوصفات النباتية", "راجع مصدر كل صنف وتركيبه، ثم قارن العينات في مشروب أو صلصة نباتية. سجّل انفصال الزيت والقوام والطعم بالمقارنة مع الوصفة التي تستخدمها حالياً.", "أغذية نباتية", "ليسيثين الصويا"],
      ru: ["Выбор соевого лецитина для растительных рецептур", "Проверьте источник и состав каждого образца, затем испытайте его в растительном напитке или соусе. Сопоставьте отделение масла, текстуру и вкус с контрольной рецептурой.", "Растительные продукты", "Соевый лецитин"],
    },
  },
  {
    slug: "functional-phospholipids-food-formulation-guide",
    ctaType: "application",
    productSlugs: ["modified-soy-lecithin", "phosphatidylcholine", "phosphatidylserine", "sunflower-lecithin"],
    relatedSlugs: [
      "phosphatidylcholine-health-supplement-guide",
      "phosphatidylserine-brain-health-guide",
      "soy-lecithin-plant-based-diet-guide",
    ],
    summaries: {
      en: ["Designing a food formulation trial with phospholipids", "Choose a measurable endpoint before selecting a phospholipid. Compare candidates in a model emulsion or dry mix, then repeat the selected trial on production equipment.", "Food formulation", "Pilot trials"],
      "zh-CN": ["食品配方中磷脂原料的对照试验", "为乳液或干混粉先选定可测量的目标，再按原料形态和检测基准选择候选磷脂。用空白对照比较分层、润湿等表现，并在实际设备上复验。文中以分层高度和干粉润湿时间为例，说明如何安排对照、记录投料条件及原料批号，并判断放大试验结果。", "食品配方", "对照试验"],
      es: ["Diseñar un ensayo de formulación alimentaria con fosfolípidos", "Elija un criterio medible antes de seleccionar un fosfolípido. Compare candidatos en una emulsión o mezcla seca y repita la prueba elegida con el equipo de planta.", "Formulación alimentaria", "Prueba piloto"],
      "pt-BR": ["Planejar um ensaio de formulação de alimentos com fosfolipídios", "Escolha um critério mensurável antes de selecionar o fosfolipídio. Compare candidatos em uma emulsão ou mistura seca e repita o ensaio no equipamento de produção.", "Formulação de alimentos", "Ensaio piloto"],
      fr: ["Concevoir un essai de formulation alimentaire avec des phospholipides", "Choisissez un critère mesurable avant de sélectionner un phospholipide. Comparez les références dans une émulsion ou un mélange sec et répétez l’essai en production.", "Formulation alimentaire", "Essais pilotes"],
      ar: ["تصميم تجربة تركيب غذائي باستخدام الفوسفوليبيدات", "حدّد معياراً قابلاً للقياس قبل اختيار المادة. قارن الأصناف في مستحلب أو خليط جاف، ثم أعد التجربة المختارة على معدات الإنتاج وسجّل الفروق.", "تركيب غذائي", "تجارب أولية"],
      ru: ["Как спланировать испытание фосфолипидов в пищевой рецептуре", "Выберите измеримый показатель до подбора сырья. Сравните образцы в эмульсии или сухой смеси, затем повторите выбранный опыт на производственном оборудовании.", "Пищевая рецептура", "Опытная партия"],
    },
  },
] as const satisfies readonly ArticleEntry[];

export type InsightSlug = (typeof entries)[number]["slug"];
export type InsightArticle = ArticleEntry<InsightSlug> & {
  localeStatus: Record<Locale, TranslationStatus>;
};

export const INSIGHT_ARTICLES: InsightArticle[] = entries.map(entry => ({
  ...entry,
  localeStatus: approvedTranslations,
}));
export const getInsightBySlug = (slug?: string) => INSIGHT_ARTICLES.find(article => article.slug === slug);

export function getInsightContent(article: InsightArticle | undefined, locale: Locale) {
  if (!article) return undefined;
  const [title, description, ...keywords] = article.summaries[locale];
  return { title, metaTitle: title, metaDescription: description, summary: description, keywords };
}

export const insightPath = (slug: InsightSlug) => `/insights/${slug}`;
export const insightRoute = (locale: Locale, slug: InsightSlug) =>
  locale === "en" ? insightPath(slug) : `/${locale}${insightPath(slug)}`;
