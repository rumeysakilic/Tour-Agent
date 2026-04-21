#!/usr/bin/env node
import { scanDirectory } from './scanner';
import { writeFile } from 'fs/promises';
import { resolve } from 'path';

async function main() {
  console.log('🔍 TourAgent CLI: Kod tabanı taranıyor...');
  const targetDir = process.cwd();
  
  try {
    const findings = await scanDirectory(targetDir);
    
    if (findings.length === 0) {
      console.log('⚠️  Hiç data-tour-id veya data-tour-context işaretleyicisi bulunamadı.');
      return;
    }
    
    console.log(`✅ Toplam ${findings.length} işaretçi bulundu.`);
    
    const baseTourSkeleton = findings.map((f, idx) => ({
      id: `step_${idx + 1}_${f.tourId.replace(/[^a-zA-Z0-9]/g, '_')}`,
      targetId: f.tourId,
      content: f.context ? `Buraya Yapay Zeka otomatik içerik yazacak. (${f.context})` : 'Açıklama eksik.',
      context: f.context || undefined,
      _detectedInFile: f.file
    }));
    
    const outPath = resolve(targetDir, 'tour.skeleton.json');
    await writeFile(outPath, JSON.stringify(baseTourSkeleton, null, 2), 'utf8');
    
    console.log(`🎉 Şablon başarıyla oluşturuldu: tour.skeleton.json`);
    console.log('🚀 Bir sonraki adım: Bu dosyayı AI motoruna göndererek otomatik veya dinamik tur başlatın.');
    
  } catch (error) {
    console.error('❌ Tarama sırasında beklenmedik bir hata oluştu:', error);
  }
}

main();
